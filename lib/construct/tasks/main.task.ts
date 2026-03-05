import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import { Cluster } from '../cluster';
import * as ecs from 'aws-cdk-lib/aws-ecs';
import * as ecs_patterns from 'aws-cdk-lib/aws-ecs-patterns';
import * as ec2 from 'aws-cdk-lib/aws-ec2';
import { Cache } from '../cache';
import { Database } from '../database';
import { Secrets } from '../secrets';
import { S3 } from '../s3';

export interface MainTaskProps extends cdk.StackProps {
    cluster: Cluster;
    cache: Cache;
    database: Database;
    secrets: Secrets;
    s3: S3
}

export class MainTask extends Construct {

    constructor(scope: Construct, props: MainTaskProps) {
        super(scope, "MainTask");

        const secret = props.database.secret;

        const taskDefinition = new ecs.FargateTaskDefinition(this, 'MainTaskDefinition', {
            cpu: 1024,
            memoryLimitMiB: 2048,
            family: 'n8n-main-task',
            runtimePlatform: {
                cpuArchitecture: ecs.CpuArchitecture.ARM64,
                operatingSystemFamily: ecs.OperatingSystemFamily.LINUX,
            },
        });

        taskDefinition.addContainer('n8n-main', {
            image: ecs.ContainerImage.fromRegistry("docker.n8n.io/n8nio/n8n"),
            containerName: 'n8n-main',
            portMappings: [{
                containerPort: 5678,
                protocol: ecs.Protocol.TCP,
            }],
            environment: {
                // EXECUTIONS_MODE: 'queue',
                N8N_MULTI_MAIN_SETUP_ENABLED: 'true',
                N8N_DISABLE_PRODUCTION_MAIN_PROCESS: 'true',
                DB_TYPE: 'postgresdb',
                // VUE_APP_URL_BASE_API: 'http://internal-n8n-main-699990264.us-east-1.elb.amazonaws.com',
                // WEBHOOK_URL: 'http://internal-n8n-main-699990264.us-east-1.elb.amazonaws.com',
                N8N_LOG_LEVEL: 'debug',
                N8N_LOG_OUTPUT: 'console',
                N8N_LOG_FORMAT: 'json',
                DB_LOGGING_ENABLED: 'true',
                GENERIC_TIMEZONE: "America/Sao_Paulo",
                N8N_BASIC_AUTH_ACTIVE: "false",
                N8N_DIAGNOSTICS_ENABLED: "true",
                N8N_PROTOCOL: "http",
                N8N_PROXY_HOPS: "1",
                N8N_RUNNERS_ENABLED: "true",
                QUEUE_BULL_REDIS_HOST: props.cache.serverlessCache.attrEndpointAddress,
                QUEUE_BULL_REDIS_PORT: "6379",
                QUEUE_HEALTH_CHECK_ACTIVE: "true",
                // N8N_EXTERNAL_STORAGE_S3_BUCKET_REGION: 'us-east-1',
                // N8N_EXTERNAL_STORAGE_S3_BUCKET_NAME: `n8n-bucket-${cdk.Aws.ACCOUNT_ID}`,
                // N8N_EXTERNAL_STORAGE_S3_HOST: 's3.us-east-1.amazonaws.com',
                // N8N_EXTERNAL_STORAGE_S3_AUTH_AUTO_DETECT: 'true',
                // N8N_AVAILABLE_BINARY_DATA_MODES:'s3',
                // N8N_DEFAULT_BINARY_DATA_MODE:'s3',
                N8N_SECURE_COOKIE: 'false',
                NO_COLOR: 'true',
            },
            secrets: {
                DB_POSTGRESDB_HOST: ecs.Secret.fromSecretsManager(secret, "host"),
                DB_POSTGRESDB_PORT: ecs.Secret.fromSecretsManager(secret, "port"),
                DB_POSTGRESDB_DATABASE: ecs.Secret.fromSecretsManager(secret, "dbname"),
                DB_POSTGRESDB_USER: ecs.Secret.fromSecretsManager(secret, "username"),
                DB_POSTGRESDB_PASSWORD: ecs.Secret.fromSecretsManager(secret, "password"),
                N8N_ENCRYPTION_KEY: ecs.Secret.fromSecretsManager(props.secrets.encryptionKey),
                N8N_LICENSE_ACTIVATION_KEY: ecs.Secret.fromSecretsManager(props.secrets.licenseKey),
            },
            logging: new ecs.AwsLogDriver({
                streamPrefix: 'n8n-main',
                mode: ecs.AwsLogDriverMode.NON_BLOCKING,
                logGroup: new cdk.aws_logs.LogGroup(this, 'MainLogGroup', {
                    logGroupName: '/ecs/n8n/main',
                    removalPolicy: cdk.RemovalPolicy.DESTROY,
                    retention: cdk.aws_logs.RetentionDays.ONE_WEEK
                })
            }),
        })

        const mainService = new ecs_patterns.ApplicationLoadBalancedFargateService(this, 'MainService', {
            cluster: props.cluster.cluster,
            publicLoadBalancer: true,
            desiredCount: 1,
            enableExecuteCommand: true,
            serviceName: 'main',
            loadBalancerName: 'n8n-main',
            minHealthyPercent: 0,
            containerCpu: 2048,
            memoryLimitMiB: 4096,
            taskDefinition,
            runtimePlatform: {
                cpuArchitecture: ecs.CpuArchitecture.ARM64,
                operatingSystemFamily: ecs.OperatingSystemFamily.LINUX,
            }
        });
        mainService.targetGroup.enableCookieStickiness(cdk.Duration.minutes(5), 'n8n');


        props.s3.bucket.grantReadWrite(mainService.taskDefinition.taskRole);
        props.database.secret.grantRead(mainService.taskDefinition.taskRole);
        props.database.databaseCluster.connections.allowFrom(mainService.service, ec2.Port.POSTGRES);
        props.cache.securityGroup.connections.allowFrom(mainService.service, ec2.Port.tcp(6379));
    }
}