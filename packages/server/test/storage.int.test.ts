import {
  CreateBucketCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { GenericContainer, Wait, type StartedTestContainer } from 'testcontainers';
import { afterAll, beforeAll, expect, test } from 'vitest';

let container: StartedTestContainer;
let endpoint: string;

beforeAll(async () => {
  container = await new GenericContainer('rustfs/rustfs:1.1.0')
    .withEnvironment({
      RUSTFS_ACCESS_KEY: 'test',
      RUSTFS_SECRET_KEY: 'test-secret',
      RUSTFS_REGION: 'ap-south-1',
    })
    .withExposedPorts(9000)
    .withWaitStrategy(Wait.forHttp('/health', 9000))
    .start();
  endpoint = `http://${container.getHost()}:${container.getMappedPort(9000)}`;
});

afterAll(async () => {
  await container?.stop();
});

test('test storage keeps a file private', async () => {
  const s3 = new S3Client({
    endpoint,
    region: 'ap-south-1',
    forcePathStyle: true,
    credentials: { accessKeyId: 'test', secretAccessKey: 'test-secret' },
  });
  const file = { Bucket: 'evidence', Key: 'sample.txt' };
  await s3.send(new CreateBucketCommand({ Bucket: file.Bucket }));
  await s3.send(new PutObjectCommand({ ...file, Body: 'made-up file' }));

  const saved = await s3.send(new GetObjectCommand(file));
  expect(await saved.Body?.transformToString()).toBe('made-up file');

  const visitor = await fetch(`${endpoint}/${file.Bucket}/${file.Key}`);
  expect(visitor.status).toBe(403);
});
