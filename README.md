# Techfest Swag Wall

A React and TypeScript app backed by AWS Amplify Gen 2. Attendees sign in with email, share a one-line build description, and see the live wall. Only the owner of a post can update or delete it.

## Deploy with Amplify Hosting

Deploy this project as a Git-connected Amplify app. The Gen 2 backend source in `amplify/` is required: Amplify Hosting deploys it in the cloud and generates `amplify_outputs.json` before building the frontend. Do not deploy only the `dist/` folder.

1. Push this project to a Git provider supported by Amplify Hosting.
2. Sign in to the AWS Console and open **AWS Amplify**.
3. Choose **Create new app** / **Host web app**, connect the Git provider, then select this repository and its deployment branch.
4. Confirm the project root is the repository root and use the build settings in `amplify.yml`.
5. Save and deploy. Amplify provisions the backend for the branch and then publishes the Vite build. Use the resulting Amplify URL to open the app.

The frontend's `amplify_outputs.json` is generated during the cloud build and is intentionally not committed. The local sandbox is not needed for this deployment flow.

## Local frontend development

Install dependencies and run Vite:

```sh
npm install
npm run dev
```

The frontend imports `amplify_outputs.json`, so local Vite development requires outputs generated for a deployed backend. The cloud deployment creates this file as part of its build.

## Cleanup

To delete the hosted app, open the AWS Amplify console, select the app, then go to **App settings** > **General** > **Delete app** and confirm. Verify that you selected the intended app first. Review the AWS console afterward for any separately created resources you still need to remove.