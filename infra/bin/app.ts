#!/usr/bin/env node
import * as cdk from "aws-cdk-lib";
import { AdminwebStack } from "../lib/adminweb-stack";

const app = new cdk.App();

// Region is hardcoded to us-east-1 because ACM certs used by CloudFront must
// live there. Account is read from the CLI profile's default env.
// An explicit env is required for route53.HostedZone.fromLookup to work.
new AdminwebStack(app, "LoshuapesAdminwebStack", {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: "us-east-1",
  },
});
