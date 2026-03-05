import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import { Cluster } from './cluster';
import * as ec2 from 'aws-cdk-lib/aws-ec2';

export interface NetworkProps extends cdk.StackProps {}

export class Network extends Construct {
    vpc: cdk.aws_ec2.IVpc;

    constructor(scope: Construct, props?: NetworkProps) {
        super(scope, "Network");

        this.vpc = new ec2.Vpc(this, 'Vpc', {
            vpcName: 'n8n-vpc',
            maxAzs: 2,
            natGateways: 1
        });
    }
}