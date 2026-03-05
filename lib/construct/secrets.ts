import { Construct } from "constructs";
import * as cdk from "aws-cdk-lib";


export class Secrets extends Construct {
    encryptionKey: cdk.aws_secretsmanager.Secret;
    licenseKey: cdk.aws_secretsmanager.Secret;

    constructor(scope: Construct) {
        super(scope, "Secrets");

        this.encryptionKey = new cdk.aws_secretsmanager.Secret(this, 'EncryptionKey', {
            secretName: 'n8n/encryptionkey'
        });

        this.licenseKey = new cdk.aws_secretsmanager.Secret(this, 'LicenseKey', {
            secretName: 'n8n/licensekey'
        });
    }
}