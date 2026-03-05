import { Construct } from "constructs";
import * as cdk from "aws-cdk-lib";
import * as s3 from "aws-cdk-lib/aws-s3";
import { RemovalPolicy } from "aws-cdk-lib";

export interface S3Props extends cdk.StackProps {}

export class S3 extends Construct {
    bucket: cdk.aws_s3.Bucket;

    constructor(scope: Construct, props?: S3Props) {
        super(scope, "S3");

        this.bucket = new cdk.aws_s3.Bucket(this, 'N8NBucket', {
            versioned: true,
            bucketName: `n8n-bucket-${cdk.Aws.ACCOUNT_ID}`,
            removalPolicy: cdk.RemovalPolicy.DESTROY,
        });
    }
}