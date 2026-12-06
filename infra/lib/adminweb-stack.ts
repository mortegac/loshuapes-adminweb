import * as path from "path";
import * as cdk from "aws-cdk-lib";
import { Construct } from "constructs";
import * as s3 from "aws-cdk-lib/aws-s3";
import * as s3deploy from "aws-cdk-lib/aws-s3-deployment";
import * as cloudfront from "aws-cdk-lib/aws-cloudfront";
import * as origins from "aws-cdk-lib/aws-cloudfront-origins";
import * as acm from "aws-cdk-lib/aws-certificatemanager";
import * as route53 from "aws-cdk-lib/aws-route53";
import * as targets from "aws-cdk-lib/aws-route53-targets";

const ROOT_DOMAIN = "loshuapes.cl";
const SITE_DOMAIN = "admin.loshuapes.cl";

// The SPA build output. Run `npm run build` in the project root (one level up)
// before `cdk deploy` so this directory exists. Vite's default outDir is `dist`.
const SPA_DIST_PATH = path.join(__dirname, "..", "..", "dist");

export class AdminwebStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // Existing public hosted zone for loshuapes.cl.
    const hostedZone = route53.HostedZone.fromLookup(this, "HostedZone", {
      domainName: ROOT_DOMAIN,
    });

    // Private bucket: all public access blocked. Served only via CloudFront OAC.
    const bucket = new s3.Bucket(this, "SiteBucket", {
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      encryption: s3.BucketEncryption.S3_MANAGED,
      enforceSSL: true,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
    });

    // DNS-validated ACM cert. Must be in us-east-1 for CloudFront (this stack is).
    const certificate = new acm.Certificate(this, "SiteCertificate", {
      domainName: SITE_DOMAIN,
      validation: acm.CertificateValidation.fromDns(hostedZone),
    });

    // CloudFront distribution. Origin uses the modern Origin Access Control (OAC)
    // pattern; the old OriginAccessIdentity is deprecated.
    const distribution = new cloudfront.Distribution(this, "SiteDistribution", {
      defaultRootObject: "index.html",
      domainNames: [SITE_DOMAIN],
      certificate,
      defaultBehavior: {
        origin: origins.S3BucketOrigin.withOriginAccessControl(bucket),
        viewerProtocolPolicy:
          cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
      },
      // SPA routing: let the client-side router handle unknown paths.
      errorResponses: [
        {
          httpStatus: 403,
          responseHttpStatus: 200,
          responsePagePath: "/index.html",
        },
        {
          httpStatus: 404,
          responseHttpStatus: 200,
          responsePagePath: "/index.html",
        },
      ],
    });

    // Route53 alias records -> CloudFront.
    const cfTarget = route53.RecordTarget.fromAlias(
      new targets.CloudFrontTarget(distribution)
    );
    new route53.ARecord(this, "SiteAliasA", {
      zone: hostedZone,
      recordName: SITE_DOMAIN,
      target: cfTarget,
    });
    new route53.AaaaRecord(this, "SiteAliasAAAA", {
      zone: hostedZone,
      recordName: SITE_DOMAIN,
      target: cfTarget,
    });

    // Upload the prebuilt SPA and invalidate the CloudFront cache.
    new s3deploy.BucketDeployment(this, "DeploySite", {
      sources: [s3deploy.Source.asset(SPA_DIST_PATH)],
      destinationBucket: bucket,
      distribution,
      distributionPaths: ["/*"],
    });

    new cdk.CfnOutput(this, "DistributionDomainName", {
      value: distribution.distributionDomainName,
    });
    new cdk.CfnOutput(this, "SiteUrl", {
      value: `https://${SITE_DOMAIN}`,
    });
  }
}
