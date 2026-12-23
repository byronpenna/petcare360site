import { CfnOutput, Duration, RemovalPolicy, Stack, type StackProps } from "aws-cdk-lib";
import * as cognito from "aws-cdk-lib/aws-cognito";
import * as dynamodb from "aws-cdk-lib/aws-dynamodb";
import * as lambda from "aws-cdk-lib/aws-lambda";
import { NodejsFunction, OutputFormat } from "aws-cdk-lib/aws-lambda-nodejs";
import * as logs from "aws-cdk-lib/aws-logs";
import * as s3 from "aws-cdk-lib/aws-s3";
import { CorsHttpMethod, HttpApi, HttpMethod, HttpNoneAuthorizer } from "aws-cdk-lib/aws-apigatewayv2";
import { HttpJwtAuthorizer } from "aws-cdk-lib/aws-apigatewayv2-authorizers";
import { HttpLambdaIntegration } from "aws-cdk-lib/aws-apigatewayv2-integrations";
import type { Construct } from "constructs";
import { fileURLToPath } from "node:url";

/** Orígenes desde los que el panel puede llamar a la API. */
const ALLOWED_ORIGINS = [
  "https://petcare360.ritsasolutions.com",
  "http://localhost:3000",
  "http://localhost:3360",
  "http://localhost:3001",
];

export class AdminStack extends Stack {
  constructor(scope: Construct, id: string, props?: StackProps) {
    super(scope, id, props);

    // Usuarios del panel: solo el personal de la clínica. Nadie puede
    // registrarse solo; las cuentas se crean con `npm run admin:create-user`.
    const userPool = new cognito.UserPool(this, "AdminUsers", {
      userPoolName: "petcare360-admin",
      selfSignUpEnabled: false,
      signInAliases: { email: true },
      signInCaseSensitive: false,
      autoVerify: { email: true },
      standardAttributes: { email: { required: true, mutable: true } },
      passwordPolicy: {
        minLength: 10,
        requireLowercase: true,
        requireUppercase: true,
        requireDigits: true,
        requireSymbols: false,
        tempPasswordValidity: Duration.days(7),
      },
      accountRecovery: cognito.AccountRecovery.EMAIL_ONLY,
      userInvitation: {
        emailSubject: "Tu acceso al panel de PetCare 360",
        emailBody:
          "Hola. Ya tienes acceso al panel de PetCare 360.<br><br>Usuario: {username}<br>Contraseña temporal: {####}<br><br>" +
          "Entra en https://petcare360.ritsasolutions.com/admin/ y cámbiala en tu primer ingreso.",
      },
      removalPolicy: RemovalPolicy.RETAIN,
    });

    const webClient = userPool.addClient("AdminWeb", {
      userPoolClientName: "petcare360-admin-web",
      generateSecret: false,
      authFlows: { userSrp: true },
      preventUserExistenceErrors: true,
      accessTokenValidity: Duration.hours(1),
      idTokenValidity: Duration.hours(1),
      refreshTokenValidity: Duration.days(30),
    });

    // Roles: el personal de la clínica (superadmin) y los dueños (cliente).
    new cognito.CfnUserPoolGroup(this, "SuperAdminGroup", {
      userPoolId: userPool.userPoolId,
      groupName: "superadmin",
      description: "Personal de la clínica: gestiona todas las fichas",
      precedence: 0,
    });
    new cognito.CfnUserPoolGroup(this, "ClienteGroup", {
      userPoolId: userPool.userPoolId,
      groupName: "cliente",
      description: "Dueños de mascotas: solo ven las fichas asociadas a su cuenta",
      precedence: 10,
    });

    // Fichas de mascotas.
    const pets = new dynamodb.TableV2(this, "Pets", {
      tableName: "petcare360-pets",
      partitionKey: { name: "id", type: dynamodb.AttributeType.STRING },
      billing: dynamodb.Billing.onDemand(),
      pointInTimeRecoverySpecification: { pointInTimeRecoveryEnabled: true },
      deletionProtection: true,
      removalPolicy: RemovalPolicy.RETAIN,
      // Fichas de un dueño registrado (propietarioSub = sub de Cognito).
      globalSecondaryIndexes: [
        { indexName: "byOwner", partitionKey: { name: "propietarioSub", type: dynamodb.AttributeType.STRING } },
      ],
    });

    // Invitaciones a dueños: la clave es el hash del token del enlace; vencen solas (TTL).
    const invites = new dynamodb.TableV2(this, "Invites", {
      tableName: "petcare360-invitaciones",
      partitionKey: { name: "tokenHash", type: dynamodb.AttributeType.STRING },
      billing: dynamodb.Billing.onDemand(),
      timeToLiveAttribute: "ttl",
      removalPolicy: RemovalPolicy.DESTROY,
    });

    // Fotos de las mascotas: privadas. El navegador sube con un permiso firmado
    // y las ve con URLs firmadas de 1 hora.
    const photos = new s3.Bucket(this, "PetPhotos", {
      bucketName: `petcare360-fotos-${this.account}`,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      encryption: s3.BucketEncryption.S3_MANAGED,
      enforceSSL: true,
      versioned: false,
      cors: [
        {
          allowedOrigins: ALLOWED_ORIGINS,
          allowedMethods: [s3.HttpMethods.POST, s3.HttpMethods.GET],
          allowedHeaders: ["*"],
          maxAge: 3600,
        },
      ],
      removalPolicy: RemovalPolicy.RETAIN,
    });

    const handler = new NodejsFunction(this, "PetsApi", {
      functionName: "petcare360-pets-api",
      entry: fileURLToPath(new URL("../lambda/pets.ts", import.meta.url)),
      runtime: lambda.Runtime.NODEJS_22_X,
      architecture: lambda.Architecture.ARM_64,
      memorySize: 256,
      timeout: Duration.seconds(10),
      environment: {
        TABLE_NAME: pets.tableName,
        INVITES_TABLE: invites.tableName,
        PHOTOS_BUCKET: photos.bucketName,
        USER_POOL_ID: userPool.userPoolId,
      },
      bundling: {
        format: OutputFormat.ESM,
        minify: true,
        // Se empaqueta el SDK (los firmadores de S3 no vienen en el runtime).
        externalModules: [],
        // Dependencias CommonJS del SDK usan require() dentro del bundle ESM.
        banner: "import { createRequire } from 'module'; const require = createRequire(import.meta.url);",
      },
      logGroup: new logs.LogGroup(this, "PetsApiLogs", {
        retention: logs.RetentionDays.ONE_MONTH,
        removalPolicy: RemovalPolicy.DESTROY,
      }),
    });
    pets.grantReadWriteData(handler);
    photos.grantReadWrite(handler);
    photos.grantDelete(handler);
    invites.grantReadWriteData(handler);
    // Registro de dueños desde una invitación.
    userPool.grant(
      handler,
      "cognito-idp:AdminCreateUser",
      "cognito-idp:AdminSetUserPassword",
      "cognito-idp:AdminAddUserToGroup",
      "cognito-idp:ListUsers",
      "cognito-idp:ListUsersInGroup",
    );

    const api = new HttpApi(this, "AdminApi", {
      apiName: "petcare360-admin",
      corsPreflight: {
        allowOrigins: ALLOWED_ORIGINS,
        allowMethods: [CorsHttpMethod.GET, CorsHttpMethod.POST, CorsHttpMethod.PUT, CorsHttpMethod.DELETE],
        allowHeaders: ["authorization", "content-type"],
        maxAge: Duration.hours(1),
      },
      defaultAuthorizer: new HttpJwtAuthorizer(
        "CognitoAuthorizer",
        `https://cognito-idp.${this.region}.amazonaws.com/${userPool.userPoolId}`,
        { jwtAudience: [webClient.userPoolClientId] },
      ),
    });

    const integration = new HttpLambdaIntegration("PetsIntegration", handler);
    api.addRoutes({ path: "/pets", methods: [HttpMethod.GET, HttpMethod.POST], integration });
    api.addRoutes({ path: "/pets/foto", methods: [HttpMethod.POST], integration });
    api.addRoutes({ path: "/pets/{id}", methods: [HttpMethod.GET, HttpMethod.PUT, HttpMethod.DELETE], integration });
    api.addRoutes({ path: "/pets/{id}/invitacion", methods: [HttpMethod.POST], integration });
    api.addRoutes({ path: "/pets/{id}/propietario", methods: [HttpMethod.PUT, HttpMethod.DELETE], integration });
    for (const kind of ["citas", "medicinas"]) {
      api.addRoutes({ path: `/pets/{id}/${kind}`, methods: [HttpMethod.POST], integration });
      api.addRoutes({ path: `/pets/{id}/${kind}/{itemId}`, methods: [HttpMethod.PUT, HttpMethod.DELETE], integration });
    }
    api.addRoutes({ path: "/clientes", methods: [HttpMethod.GET], integration });
    api.addRoutes({ path: "/mis-mascotas", methods: [HttpMethod.GET], integration });
    // Públicas: abrir y aceptar una invitación (el token del enlace es la credencial).
    api.addRoutes({
      path: "/invitaciones/{token}",
      methods: [HttpMethod.GET, HttpMethod.POST],
      integration,
      authorizer: new HttpNoneAuthorizer(),
    });

    new CfnOutput(this, "UserPoolId", { value: userPool.userPoolId });
    new CfnOutput(this, "UserPoolClientId", { value: webClient.userPoolClientId });
    new CfnOutput(this, "ApiUrl", { value: api.apiEndpoint });
    new CfnOutput(this, "Region", { value: this.region });
  }
}
