import { App } from "aws-cdk-lib";
import { AdminStack } from "../lib/admin-stack.js";

const app = new App();

// Todo el proyecto vive en la cuenta "aula" (perfil AWS_PROFILE=aula), us-east-1.
new AdminStack(app, "PetCare360-Admin", {
  env: { account: "861418247819", region: "us-east-1" },
  description: "PetCare 360: admin de fichas de mascotas (Cognito + API + DynamoDB)",
  tags: { project: "petcare360" },
});
