# Lock In

Log workouts and build reusable routines. Workout history and routines are stored on the device you use.

[Mobile test site](https://lockin-workouts-test.fastartichoke512.chatgpt.site) · [Android releases](https://github.com/pranitmalhotra/lockin/releases) · [Changelog](CHANGELOG.md)

## Exercise catalog in Claude

In Claude, add a custom connector named **Lock In** with this URL.

```text
https://lockin-workouts-test.fastartichoke512.chatgpt.site/exercise-mcp
```

Select **API key**, choose **Authorization: Bearer**, and enter the Lock In connector key. [Claude custom connector instructions](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp)

- `search_exercises` searches by name, muscle group, or equipment.
- `get_exercise` fetches a catalog entry by name.
- `add_exercise` adds an exercise to the shared catalog. New entries appear when the test app opens its exercise picker online.

Catalog entries are public and may include equipment and a short description. Use the catalog for exercise metadata only. Workout logs and routines stay on your device.

## Development

Run `npm ci` and `npm run dev` for the front end. Run `npm run build` to build the offline web app or `npm run build:site` to bundle it with the exercise server. The deployed server uses the `DB` D1 binding, migrations in `drizzle/`, and a secret named `LOCKIN_MCP_KEY`.
