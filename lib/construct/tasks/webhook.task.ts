import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import { Cluster } from '../cluster';
import * as ecs from 'aws-cdk-lib/aws-ecs';
import * as ecs_patterns from 'aws-cdk-lib/aws-ecs-patterns';
import { Database } from '../database';
import { Cache } from '../cache';
import { Secrets } from '../secrets';

export interface TaskWebhookProps extends cdk.StackProps {
        cluster: Cluster;
        cache: Cache;
        database: Database; 
            secrets: Secrets;
}

export class WebhookTask extends Construct {

    constructor(scope: Construct, props: TaskWebhookProps) {
        super(scope, "WebhookTask");

    }
}