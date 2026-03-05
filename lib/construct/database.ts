import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as rds from 'aws-cdk-lib/aws-rds';
import { Network } from './network';

export interface DatabaseProps extends cdk.StackProps {
    network: Network
}

export class Database extends Construct {
    secret: cdk.aws_rds.DatabaseSecret;
    databaseCluster: cdk.aws_rds.DatabaseCluster;

    constructor(scope: Construct, props: DatabaseProps) {
        super(scope, "Database");

        this.secret = new rds.DatabaseSecret(this, 'DatabaseClusterSecret', {
            username: 'masteruser',
            secretName: 'n8n/aurora-secret',
        });

        this.databaseCluster = new rds.DatabaseCluster(this, 'DatabaseCluster', {
            engine: rds.DatabaseClusterEngine.auroraPostgres({
                version: rds.AuroraPostgresEngineVersion.VER_16_8,
            }),
            credentials: rds.Credentials.fromSecret(this.secret),
            writer: rds.ClusterInstance.serverlessV2('writer'),
            clusterIdentifier: 'n8n-database',
            defaultDatabaseName: 'n8n',
            removalPolicy: cdk.RemovalPolicy.DESTROY, // Change to RETAIN for production
            serverlessV2MinCapacity: 0,
            serverlessV2MaxCapacity: 3,
            storageEncrypted: true,
            vpc: props.network.vpc,
            vpcSubnets: {
                subnetType: cdk.aws_ec2.SubnetType.PRIVATE_WITH_EGRESS
            },
            enableDataApi: true,
        });
    }
}