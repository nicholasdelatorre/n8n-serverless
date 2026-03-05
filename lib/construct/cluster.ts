import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as ecs from 'aws-cdk-lib/aws-ecs';
import { Network } from './network';

export interface ClusterProps extends cdk.StackProps {
    network: Network
}

export class Cluster extends Construct {
    cluster: cdk.aws_ecs.Cluster;

    constructor(scope: Construct, props: ClusterProps) {
        super(scope, "Cluster");

        this.cluster = new ecs.Cluster(this, 'Cluster', {
            vpc: props.network.vpc,
            containerInsightsV2: ecs.ContainerInsights.ENHANCED,
            clusterName: 'n8n-cluster',
        });
    }
}