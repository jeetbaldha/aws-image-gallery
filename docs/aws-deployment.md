# EC2 + S3 deployment checklist

The original training brief called for an Ubuntu EC2 instance, a dedicated VPC, Systems Manager access, three public S3 images, Node.js/Express, and a personalized completion page. This implementation is compatible with that design. These are manual deployment instructions, not a record of a deployed instance.

## 1. Network and access

1. In your chosen AWS region, create a VPC (for example a /16 private CIDR) and a subnet for the demo instance. Configure a route to an internet gateway if using a public subnet; use appropriate outbound connectivity for Systems Manager.
2. Create an EC2 IAM role with the managed `AmazonSSMManagedInstanceCore` policy. Attach it as an instance profile. Do not create access keys for this application.
3. Launch a supported Ubuntu AMI, ensure SSM Agent is installed/running, and verify the instance appears as a managed node in Systems Manager.
4. Restrict inbound network access. For a short demonstration, allow TCP 3000 only from your test client's IP address. Do not allow inbound SSH if Session Manager is sufficient. For a production deployment, use HTTPS via a load balancer or reverse proxy and restrict direct access to the app port.
5. Connect with Session Manager.

Official guidance: [Session Manager](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/connect-with-systems-manager-session-manager.html), [instance permissions](https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager-getting-started-instance-profile.html).

## 2. Image storage

Upload the three original sample SVG illustrations from `public/images/` into the `gallery/` prefix of a dedicated S3 bucket. Verify the MIME type is `image/svg+xml` and use only intended public content.

For the public-image training exercise, use precisely scoped read-only access to the intended objects, following [AWS public access guidance](https://docs.aws.amazon.com/AmazonS3/latest/userguide/granting-public-access.html). Never grant unauthenticated writes or bucket listing. Respect account/organization restrictions; don't disable account-wide Block Public Access to bypass them. For private content, keep the bucket private; the direct public-URL mode here isn't a private-media authorization system.

Copy the three HTTPS object URLs from the S3 console. Verify that each intended public demo object loads separately before configuring the web app.

## 3. Application

Install a supported Node.js LTS release (22 or later) and npm using [Node.js official instructions](https://nodejs.org/en/download). Then copy the repository to the instance and run:

```sh
node -v
npm -v
npm ci
npm test
```

To enable S3 mode, replace all three example URLs with the exact actual URLs from your bucket. These are placeholders, not a deployed bucket:

```sh
export GALLERY_IMAGE_URLS='https://example-gallery.s3.ap-south-1.amazonaws.com/gallery/alpine-dusk.svg,https://example-gallery.s3.ap-south-1.amazonaws.com/gallery/desert-horizon.svg,https://example-gallery.s3.ap-south-1.amazonaws.com/gallery/coastal-blue.svg'
export PORT=3000
node app.js
```

For a persistent service, use a process supervisor such as systemd with a restricted user; configure the runtime environment separately from Git. Never commit credential files.

## 4. Verify

- Confirm Node and npm versions on the instance.
- Visit `http://<EC2-public-ip>:3000/` from the permitted test IP (or your configured HTTPS endpoint).
- Confirm the page displays **S3 configuration** and all three images load; click an image to test the lightbox.
- Check `/health` reports `s3`.
- Take real screenshots of the version commands and deployed app. Do not treat the local README screenshot as proof of cloud deployment.

## 5. Clean up

To avoid ongoing costs after a demonstration, stop or terminate the test instance as appropriate, confirm attached volumes and assigned public IPv4 resources are released when no longer needed, and remove the demonstration objects/resources according to your intended retention policy. AWS resources can incur charges; verify costs before launching.
