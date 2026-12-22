#!/usr/bin/env bash
# Crea una cuenta del personal (rol superadmin). Cognito envía al correo una
# contraseña temporal. Los dueños (rol cliente) se registran con una invitación.
# Uso: npm run admin:create-user -- persona@correo.com
set -euo pipefail
email="${1:?Uso: npm run admin:create-user -- persona@correo.com}"
# El ID del pool sale de lib/admin-config.ts (generado por el deploy): el usuario
# aula no tiene permiso para leer el stack de CloudFormation.
pool=$(sed -n 's/.*userPoolId: "\(.*\)".*/\1/p' "$(dirname "$0")/../../lib/admin-config.ts")
aws cognito-idp admin-create-user --profile aula --region us-east-1 \
  --user-pool-id "$pool" --username "$email" \
  --user-attributes Name=email,Value="$email" Name=email_verified,Value=true \
  --desired-delivery-mediums EMAIL --query 'User.{usuario:Username,estado:UserStatus}'
# Las cuentas creadas así son del personal de la clínica.
aws cognito-idp admin-add-user-to-group --profile aula --region us-east-1 \
  --user-pool-id "$pool" --username "$email" --group-name superadmin
echo "Agregado al grupo superadmin"
