# Cloud Canvas · AWS EC2 & S3 Image Gallery

An EC2-ready Node.js and Express gallery with a configurable Amazon S3 image source, responsive design and a personalized completion page.

## Sample gallery artwork

| Alpine dusk | Desert horizon | Coastal blue |
| --- | --- | --- |
| ![](public/images/alpine-dusk.svg) | ![](public/images/desert-horizon.svg) | ![](public/images/coastal-blue.svg) |

## Project overview

This is a new, AI-assisted portfolio rebuild based on my original AWS EC2/S3 training project brief. It demonstrates how a Node.js application and static image storage can be separated. The supplied illustrations and local demo let reviewers run the example without an AWS account.

| Feature | Implementation |
| --- | --- |
| Web application | Express serves a responsive gallery and completion page |
| Image source | Three bundled sample illustrations, or three configured HTTPS S3 object URLs |
| Gallery experience | Image previews, keyboard-accessible lightbox, loading and error states |
| Operations | JSON health endpoint, reproducible lockfile, automated HTTP tests |
| Configuration | Environment variables; no AWS keys included |

## Architecture

```mermaid
flowchart LR
  B[Browser] -->|Page and gallery JSON| E[EC2 Ubuntu / Express]
  E -->|Gallery object URLs| B
  B -->|Image GET requests| S[Amazon S3 public demo objects]
  M[AWS Systems Manager] -->|Session Manager| E
```

The browser requests the HTML and metadata from Express, then fetches the images directly from S3 when cloud mode is configured. The local mode substitutes bundled illustrations to make development and review reproducible. This sample intentionally does not upload, delete or list S3 objects.

## Run locally

Requires Node.js 22+ and npm.

```bash
npm ci
npm test
npm start
```

Open **http://localhost:3000**. Click any of the three gallery images to view a larger preview. The page displays **Local demo** until S3 URLs are configured.

### API

- `GET /health` returns `{"status":"ok","mode":"local"}` (or `s3`).
- `GET /api/gallery` returns the gallery mode and three image objects.
- `GET /` serves the completion page.

## Deploy to AWS

See [EC2 and S3 deployment guide](docs/aws-deployment.md), including an IAM instance role, VPC, S3 configuration, and a validation checklist. The project supports EC2/S3 deployment, but this rebuild has been tested locally; no current live AWS deployment, production metrics or cloud costs are claimed.

## Validation

Run `npm test` for five automated tests: local mode, S3 configuration, invalid URL safety, HTTP routes and image assets, and S3-mode API configuration. The sample images above are bundled illustrations, not a screenshot of a deployed application. S3 availability and EC2 networking require validation in the target AWS account. Browser UI checks were not completed in this environment.

## Security

- No access keys, credentials, personal files, or real AWS account identifiers are stored in this repository.
- This version only accepts HTTPS S3 URLs without embedded credentials or query parameters.
- For real private media, keep S3 Block Public Access enabled and use an authenticated application with short-lived signed URLs or CloudFront access controls instead.
- Do not use private images for public gallery assets.

**Portfolio: Jeet Baldha** · Computer Engineering · AWS cloud and web development
