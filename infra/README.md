# loshuapes-adminweb infra

CDK v2 app hosting the admin SPA on S3 + CloudFront at `admin.loshuapes.cl`.

## Quickstart

```bash
npm install                                  # install CDK deps (run inside infra/)
cd .. && npm run build && cd infra           # build the SPA -> ../dist
npx cdk bootstrap --profile loshuapes        # one-time per account/region (us-east-1)
npx cdk deploy --profile loshuapes           # deploy the stack
```
