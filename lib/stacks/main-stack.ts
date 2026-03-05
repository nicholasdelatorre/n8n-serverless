import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import { Cluster } from '../construct/cluster';
import { MainTask } from '../construct/tasks/main.task';
import { WorkerTask } from '../construct/tasks/worker.task';
import { WebhookTask } from '../construct/tasks/webhook.task';
import { Network } from '../construct/network';
import { Cache } from '../construct/cache';
import { Database } from '../construct/database';
import { Secrets } from '../construct/secrets';
import { S3 } from '../construct/s3';

export class MainStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    cdk.Tags.of(this).add('owner', 'r.nevesbraga@gmail.com');

    const network = new Network(this);

    const cluster = new Cluster(this, {
      network
    });

    const cache = new Cache(this, {
      network
    });

    const database = new Database(this, {
      network
    });

    const secrets = new Secrets(this);

    const s3 = new S3(this);

    const taskMain = new MainTask(this, {
      cluster,
      cache,
      database,
      secrets,
      s3
    });

    const workerTask = new WorkerTask(this, {
      cluster,
      cache,
      database,
      secrets,
      s3
    });

    // const taskWebhook = new WebhookTask(this, {
    //   cluster,
    //   cache,
    //   database,
    //   secrets
    // });


  }
}
