import { createHash, randomBytes, randomUUID } from "node:crypto";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DeleteCommand,
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  QueryCommand,
  ScanCommand,
  type ScanCommandOutput,
} from "@aws-sdk/lib-dynamodb";
import { DeleteObjectCommand, GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { createPresignedPost } from "@aws-sdk/s3-presigned-post";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import {
  AdminAddUserToGroupCommand,
  AdminCreateUserCommand,
  AdminSetUserPasswordCommand,
  CognitoIdentityProviderClient,
  ListUsersCommand,
  ListUsersInGroupCommand,
  type UserType,
} from "@aws-sdk/client-cognito-identity-provider";
import type { APIGatewayProxyEventV2, APIGatewayProxyStructuredResultV2 } from "aws-lambda";
import {
  passwordProblem,
  PHOTO_MAX_BYTES,
  PHOTO_TYPES,
  validateCita,
  validateMedicina,
  validatePet,
  type Cita,
  type ClientAccount,
  type Medicina,
  type Pet,
  type Role,
} from "../../lib/pet-schema.js";

const TABLE = process.env.TABLE_NAME!;
const INVITES = process.env.INVITES_TABLE!;
const BUCKET = process.env.PHOTOS_BUCKET!;
const USER_POOL = process.env.USER_POOL_ID!;
const INVITE_DAYS = 7;

const db = DynamoDBDocumentClient.from(new DynamoDBClient({}), {
  marshallOptions: { removeUndefinedValues: true },
});
const s3 = new S3Client({});
const cognito = new CognitoIdentityProviderClient({});

const EXT: Record<(typeof PHOTO_TYPES)[number], string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

type StoredPet = Pet & { invitacion?: Pet["invitacion"] & { tokenHash?: string } };
type Invite = { tokenHash: string; petId: string; correo: string; createdBy: string; venceEn: string; ttl: number };

const json = (statusCode: number, body: unknown): APIGatewayProxyStructuredResultV2 => ({
  statusCode,
  headers: { "content-type": "application/json; charset=utf-8" },
  body: body === undefined ? "" : JSON.stringify(body),
});

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

function parseBody(raw: string | undefined): Record<string, unknown> | null {
  try {
    const v = JSON.parse(raw ?? "{}");
    return v && typeof v === "object" ? v : null;
  } catch {
    return null;
  }
}

/** Grupos de Cognito del token. API Gateway los entrega como "[a b]". */
function rolesOf(claims: Record<string, unknown>): Role[] {
  const raw = claims["cognito:groups"];
  const list = Array.isArray(raw) ? raw.map(String) : String(raw ?? "").replace(/[[\]]/g, "").split(/[\s,]+/);
  return list.filter((g): g is Role => g === "superadmin" || g === "cliente");
}

/**
 * Las primeras fichas (antes del 2026-12-21) usaban perro/gato y edad en años
 * y meses, sin datos del propietario. Se adaptan al leerlas.
 */
function normalize(item: Record<string, unknown>): StoredPet {
  const legacy: Record<string, string> = { perro: "canino", gato: "felino" };
  const especie = legacy[item.especie as string] ?? item.especie;
  const { edadAnios: _a, edadMeses: _m, ...rest } = item;
  return {
    propietarioDui: "",
    propietarioCorreo: "",
    propietarioTelefono: "",
    propietarioDireccion: "",
    fechaNacimiento: "",
    referidoPor: "",
    fotoKey: "",
    citas: [],
    medicinas: [],
    ...rest,
    especie,
  } as unknown as StoredPet;
}

const signPhoto = (key: string) => getSignedUrl(s3, new GetObjectCommand({ Bucket: BUCKET, Key: key }), { expiresIn: 3600 });

/** Ficha lista para enviar: sin datos internos y con la URL temporal de la foto. */
async function present(pet: StoredPet): Promise<Pet> {
  const { fotoUrl: _u, invitacion, ...rest } = pet;
  const out: Pet = { ...rest };
  if (invitacion) out.invitacion = { correo: invitacion.correo, enviadaEn: invitacion.enviadaEn, venceEn: invitacion.venceEn };
  if (pet.fotoKey) out.fotoUrl = await signPhoto(pet.fotoKey);
  out.medicinas = await Promise.all(
    (pet.medicinas ?? []).map(async ({ fotoUrl: _m, ...m }) => (m.fotoKey ? { ...m, fotoUrl: await signPhoto(m.fotoKey) } : m)),
  );
  return out;
}

/** Las URLs firmadas no se guardan. */
function stripUrls(pet: StoredPet): StoredPet {
  const { fotoUrl: _f, ...rest } = pet;
  return { ...rest, medicinas: (pet.medicinas ?? []).map(({ fotoUrl: _m, ...m }) => m) };
}

async function getPet(id: string) {
  const { Item } = await db.send(new GetCommand({ TableName: TABLE, Key: { id } }));
  return Item ? normalize(Item) : null;
}

async function deletePhoto(key: string | undefined) {
  if (key) await s3.send(new DeleteObjectCommand({ Bucket: BUCKET, Key: key }));
}

async function findUserByEmail(email: string) {
  const { Users } = await cognito.send(
    new ListUsersCommand({ UserPoolId: USER_POOL, Filter: `email = "${email}"`, Limit: 1 }),
  );
  const user = Users?.[0];
  return user ? user.Attributes?.find((a) => a.Name === "sub")?.Value ?? null : null;
}

/** Todas las cuentas con rol cliente. */
async function listClients(): Promise<Omit<ClientAccount, "mascotas">[]> {
  const users: UserType[] = [];
  let next: string | undefined;
  do {
    const page = await cognito.send(new ListUsersInGroupCommand({ UserPoolId: USER_POOL, GroupName: "cliente", NextToken: next }));
    users.push(...(page.Users ?? []));
    next = page.NextToken;
  } while (next);
  const attr = (u: UserType, n: string) => u.Attributes?.find((a) => a.Name === n)?.Value ?? "";
  return users
    .filter((u) => u.Enabled !== false)
    .map((u) => ({ sub: attr(u, "sub"), email: attr(u, "email") }))
    .sort((a, b) => a.email.localeCompare(b.email));
}

/** Invitación vigente para el token del enlace, o el motivo por el que no sirve. */
async function loadInvite(token: string): Promise<{ invite: Invite; pet: StoredPet } | { error: string }> {
  const invalid = { error: "Este enlace ya no es válido. Pide a la clínica uno nuevo." };
  if (!/^[\w-]{20,100}$/.test(token)) return invalid;
  const { Item } = await db.send(new GetCommand({ TableName: INVITES, Key: { tokenHash: hashToken(token) } }));
  const invite = Item as Invite | undefined;
  if (!invite || invite.venceEn < new Date().toISOString()) return invalid;
  const pet = await getPet(invite.petId);
  if (!pet || pet.propietarioCorreo !== invite.correo) return invalid;
  if (pet.propietarioSub) return { error: "Esta mascota ya está asociada a una cuenta. Entra con tu correo y contraseña." };
  return { invite, pet };
}

// ---------------------------------------------------------------------------
// Rutas públicas: abrir y aceptar una invitación.

async function publicRoute(event: APIGatewayProxyEventV2) {
  const token = event.pathParameters?.token ?? "";
  const found = await loadInvite(token);
  if ("error" in found) return json(410, { message: found.error });
  const { invite, pet } = found;

  if (event.requestContext.http.method === "GET") {
    const existing = await findUserByEmail(invite.correo);
    return json(200, { mascota: pet.nombre, correo: invite.correo, cuentaExiste: !!existing });
  }

  // POST: registrar (o vincular a la cuenta existente) y asociar la mascota.
  let sub = await findUserByEmail(invite.correo);
  const cuentaExistente = !!sub;
  if (!sub) {
    const password = String(parseBody(event.body)?.password ?? "");
    const problem = passwordProblem(password);
    if (problem) return json(400, { errors: { password: problem } });
    const created = await cognito.send(
      new AdminCreateUserCommand({
        UserPoolId: USER_POOL,
        Username: invite.correo,
        MessageAction: "SUPPRESS",
        UserAttributes: [
          { Name: "email", Value: invite.correo },
          // El enlace llegó por un canal que la clínica eligió para este dueño.
          { Name: "email_verified", Value: "true" },
        ],
      }),
    );
    sub = created.User?.Attributes?.find((a) => a.Name === "sub")?.Value ?? null;
    if (!sub) throw new Error("Cognito no devolvió el sub del usuario creado");
    await cognito.send(
      new AdminSetUserPasswordCommand({ UserPoolId: USER_POOL, Username: invite.correo, Password: password, Permanent: true }),
    );
  }
  await cognito.send(new AdminAddUserToGroupCommand({ UserPoolId: USER_POOL, Username: invite.correo, GroupName: "cliente" }));

  // Un solo uso: si otra petición ya la consumió, esta falla aquí.
  await db.send(
    new DeleteCommand({ TableName: INVITES, Key: { tokenHash: invite.tokenHash }, ConditionExpression: "attribute_exists(tokenHash)" }),
  );
  const { invitacion: _i, ...rest } = pet;
  await db.send(
    new PutCommand({
      TableName: TABLE,
      Item: { ...rest, propietarioSub: sub, updatedAt: new Date().toISOString(), propietarioCuenta: invite.correo, updatedBy: invite.correo },
    }),
  );
  return json(200, { correo: invite.correo, cuentaExistente, mascota: pet.nombre });
}

// ---------------------------------------------------------------------------

export async function handler(event: APIGatewayProxyEventV2): Promise<APIGatewayProxyStructuredResultV2> {
  const route = event.routeKey;
  const id = event.pathParameters?.id;

  try {
    if (route.includes("/invitaciones/")) return await publicRoute(event);

    const claims = (event.requestContext as unknown as { authorizer?: { jwt?: { claims?: Record<string, unknown> } } })
      .authorizer?.jwt?.claims;
    if (!claims) return json(401, { message: "Tu sesión terminó. Vuelve a entrar." });
    const roles = rolesOf(claims);
    const actor = String(claims.email ?? claims.sub);

    // Cliente: solo sus mascotas, en lectura.
    if (route === "GET /mis-mascotas") {
      const { Items } = await db.send(
        new QueryCommand({
          TableName: TABLE,
          IndexName: "byOwner",
          KeyConditionExpression: "propietarioSub = :s",
          ExpressionAttributeValues: { ":s": String(claims.sub) },
        }),
      );
      const pets = await Promise.all((Items ?? []).map((i) => present(normalize(i))));
      pets.sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
      return json(200, { items: pets });
    }

    // Todo lo demás es del personal de la clínica.
    if (!roles.includes("superadmin")) return json(403, { message: "Tu cuenta no tiene permiso para esto." });

    if (route === "POST /pets/foto") {
      const type = parseBody(event.body)?.contentType as (typeof PHOTO_TYPES)[number];
      if (!PHOTO_TYPES.includes(type)) return json(400, { errors: { fotoKey: "La foto debe ser JPG, PNG o WebP." } });
      const key = `fotos/${randomUUID()}.${EXT[type]}`;
      const post = await createPresignedPost(s3, {
        Bucket: BUCKET,
        Key: key,
        Conditions: [["content-length-range", 1, PHOTO_MAX_BYTES], ["eq", "$Content-Type", type]],
        Fields: { "Content-Type": type },
        Expires: 300,
      });
      return json(200, { key, url: post.url, fields: post.fields });
    }

    if (route === "GET /pets") {
      const items: StoredPet[] = [];
      let start: ScanCommandOutput["LastEvaluatedKey"];
      do {
        const page = await db.send(new ScanCommand({ TableName: TABLE, ExclusiveStartKey: start }));
        items.push(...(page.Items ?? []).map(normalize));
        start = page.LastEvaluatedKey;
      } while (start);
      items.sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
      return json(200, { items: await Promise.all(items.map(present)) });
    }

    if (route === "POST /pets") {
      const body = parseBody(event.body);
      if (!body) return json(400, { message: "El cuerpo no es JSON válido." });
      const parsed = validatePet(body);
      if (!parsed.ok) return json(400, { errors: parsed.errors });
      const now = new Date().toISOString();
      const pet: StoredPet = { id: randomUUID(), ...parsed.value, createdAt: now, updatedAt: now, updatedBy: actor };
      await db.send(new PutCommand({ TableName: TABLE, Item: pet }));
      return json(201, await present(pet));
    }

    if (route === "GET /pets/{id}" && id) {
      const pet = await getPet(id);
      return pet ? json(200, await present(pet)) : json(404, { message: "No existe esa ficha." });
    }

    if (route === "PUT /pets/{id}" && id) {
      const body = parseBody(event.body);
      if (!body) return json(400, { message: "El cuerpo no es JSON válido." });
      const parsed = validatePet(body);
      if (!parsed.ok) return json(400, { errors: parsed.errors });
      const old = await getPet(id);
      if (!old) return json(404, { message: "No existe esa ficha." });
      const pet: StoredPet = { ...old, ...parsed.value, updatedAt: new Date().toISOString(), updatedBy: actor };
      await db.send(new PutCommand({ TableName: TABLE, Item: pet }));
      if (old.fotoKey && old.fotoKey !== pet.fotoKey) await deletePhoto(old.fotoKey);
      return json(200, await present(pet));
    }

    if (route === "DELETE /pets/{id}" && id) {
      const { Attributes } = await db.send(new DeleteCommand({ TableName: TABLE, Key: { id }, ReturnValues: "ALL_OLD" }));
      await deletePhoto(Attributes?.fotoKey);
      for (const m of (Attributes?.medicinas ?? []) as Medicina[]) await deletePhoto(m.fotoKey);
      const oldInvite = (Attributes as StoredPet | undefined)?.invitacion?.tokenHash;
      if (oldInvite) await db.send(new DeleteCommand({ TableName: INVITES, Key: { tokenHash: oldInvite } }));
      return json(204, undefined);
    }

    // Citas y medicinas: listas dentro de la ficha, con su propio id.
    const itemRoute = /^(POST|PUT|DELETE) \/pets\/\{id\}\/(citas|medicinas)/.exec(route);
    if (itemRoute && id) {
      const [, method, kind] = itemRoute as unknown as [string, "POST" | "PUT" | "DELETE", "citas" | "medicinas"];
      const itemId = event.pathParameters?.itemId;
      const pet = await getPet(id);
      if (!pet) return json(404, { message: "No existe esa ficha." });
      const list = [...((pet[kind] ?? []) as (Cita | Medicina)[])];
      const index = itemId ? list.findIndex((x) => x.id === itemId) : -1;
      if (itemId && index < 0) return json(404, { message: "Ese registro ya no existe." });
      const old = index >= 0 ? list[index] : undefined;

      if (method === "DELETE") {
        list.splice(index, 1);
        if (kind === "medicinas") await deletePhoto((old as Medicina).fotoKey);
      } else {
        const parsed = kind === "citas" ? validateCita(parseBody(event.body) ?? {}) : validateMedicina(parseBody(event.body) ?? {});
        if (!parsed.ok) return json(400, { errors: parsed.errors });
        const item = { ...(old ?? { id: randomUUID(), createdAt: new Date().toISOString() }), ...parsed.value, updatedBy: actor };
        if (old) list[index] = item as Cita | Medicina;
        else list.push(item as Cita | Medicina);
        if (kind === "medicinas") {
          const prev = (old as Medicina | undefined)?.fotoKey;
          if (prev && prev !== (item as Medicina).fotoKey) await deletePhoto(prev);
        }
      }
      const updated: StoredPet = { ...pet, [kind]: list, updatedAt: new Date().toISOString(), updatedBy: actor };
      await db.send(new PutCommand({ TableName: TABLE, Item: stripUrls(updated) }));
      return json(200, await present(updated));
    }

    // Cuentas de dueños, para asociarlas a una ficha.
    if (route === "GET /clientes") {
      const [clients, all] = await Promise.all([
        listClients(),
        db.send(new ScanCommand({ TableName: TABLE, ProjectionExpression: "propietarioSub" })),
      ]);
      const counts = new Map<string, number>();
      for (const i of all.Items ?? []) if (i.propietarioSub) counts.set(i.propietarioSub, (counts.get(i.propietarioSub) ?? 0) + 1);
      const items: ClientAccount[] = clients.map((c) => ({ ...c, mascotas: counts.get(c.sub) ?? 0 }));
      return json(200, { items });
    }

    // Asociar la ficha a una cuenta de dueño que ya existe.
    if (route === "PUT /pets/{id}/propietario" && id) {
      const sub = String(parseBody(event.body)?.sub ?? "");
      const pet = await getPet(id);
      if (!pet) return json(404, { message: "No existe esa ficha." });
      const account = (await listClients()).find((c) => c.sub === sub);
      if (!account) return json(400, { message: "Esa cuenta no existe o no es de un dueño." });
      if (pet.invitacion?.tokenHash) {
        await db.send(new DeleteCommand({ TableName: INVITES, Key: { tokenHash: pet.invitacion.tokenHash } }));
      }
      const { invitacion: _i, ...rest } = pet;
      const updated: StoredPet = {
        ...rest,
        propietarioSub: account.sub,
        propietarioCuenta: account.email,
        updatedAt: new Date().toISOString(),
        updatedBy: actor,
      };
      await db.send(new PutCommand({ TableName: TABLE, Item: updated }));
      return json(200, await present(updated));
    }

    // Quitar la asociación (la cuenta del dueño sigue existiendo).
    if (route === "DELETE /pets/{id}/propietario" && id) {
      const pet = await getPet(id);
      if (!pet) return json(404, { message: "No existe esa ficha." });
      const { propietarioSub: _s, propietarioCuenta: _c, ...rest } = pet;
      const updated: StoredPet = { ...rest, updatedAt: new Date().toISOString(), updatedBy: actor };
      await db.send(new PutCommand({ TableName: TABLE, Item: updated }));
      return json(200, await present(updated));
    }

    // Invitar al dueño: genera un enlace de un solo uso. El anterior deja de servir.
    if (route === "POST /pets/{id}/invitacion" && id) {
      const pet = await getPet(id);
      if (!pet) return json(404, { message: "No existe esa ficha." });
      if (pet.propietarioSub) return json(409, { message: "El dueño ya está registrado." });
      const correo = pet.propietarioCorreo;
      if (!correo || correo.includes('"')) return json(400, { message: "La ficha necesita un correo válido del propietario." });

      const token = randomBytes(32).toString("base64url");
      const tokenHash = hashToken(token);
      const now = new Date();
      const venceEn = new Date(now.getTime() + INVITE_DAYS * 86_400_000).toISOString();
      if (pet.invitacion?.tokenHash) {
        await db.send(new DeleteCommand({ TableName: INVITES, Key: { tokenHash: pet.invitacion.tokenHash } }));
      }
      const invite: Invite = { tokenHash, petId: id, correo, createdBy: actor, venceEn, ttl: Math.floor(Date.parse(venceEn) / 1000) };
      await db.send(new PutCommand({ TableName: INVITES, Item: invite }));
      const updated: StoredPet = { ...pet, invitacion: { correo, enviadaEn: now.toISOString(), venceEn, tokenHash } };
      await db.send(new PutCommand({ TableName: TABLE, Item: updated }));
      return json(201, { token, venceEn, pet: await present(updated) });
    }

    return json(405, { message: "Método no permitido." });
  } catch (err) {
    const name = (err as { name?: string }).name;
    if (name === "InvalidPasswordException") return json(400, { errors: { password: "La contraseña no cumple los requisitos." } });
    if (name === "ConditionalCheckFailedException") return json(410, { message: "Este enlace ya se usó." });
    console.error(err);
    return json(500, { message: "Error interno. Intenta de nuevo." });
  }
}
