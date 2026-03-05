import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import { aws_elasticache as elasticache } from 'aws-cdk-lib';
import { Network } from './network';

export interface CacheProps extends cdk.StackProps {
    network: Network;
}

export class Cache extends Construct {
    securityGroup: cdk.aws_ec2.SecurityGroup;
    serverlessCache: cdk.aws_elasticache.CfnServerlessCache;

    constructor(scope: Construct, props: CacheProps) {
        super(scope, "Cache");

        this.securityGroup = new cdk.aws_ec2.SecurityGroup(this, 'CacheSecurityGroup', {
            vpc: props.network.vpc,
            allowAllOutbound: true,
            description: 'Security group for n8n cache',
            securityGroupName: 'n8n-cache-sg',
        });

        this.serverlessCache = new elasticache.CfnServerlessCache(this, 'ServerlessCache', {
            engine: 'valkey',
            serverlessCacheName: 'n8n-cache',
            subnetIds: props.network.vpc.selectSubnets({
                subnetType: cdk.aws_ec2.SubnetType.PRIVATE_WITH_EGRESS
            }).subnetIds,
            securityGroupIds: [this.securityGroup.securityGroupId],
        });

    }
}