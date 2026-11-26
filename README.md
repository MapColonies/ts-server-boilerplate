# Map Colonies typescript service template

----------------------------------

This is a basic repo template for building new MapColonies web services in Typescript.

> [!IMPORTANT]
> To regenerate the types on openapi change run the command `npm run generate:openapi-types`.

> [!WARNING]
> After creating a new repo based on this template, you should delete the CODEOWNERS file.


## Development
When in development you should use the command `npm run start:dev`. The main benefits are that it enables offline mode for the config package, and source map support for NodeJS errors.

### Template Features:

- eslint configuration by [@map-colonies/eslint-config](https://github.com/MapColonies/eslint-config)

- prettier configuration by [@map-colonies/prettier-config](https://github.com/MapColonies/prettier-config)

- jest

- .nvmrc

- Multi stage production-ready Dockerfile

- commitlint

- git hooks

- logging by [@map-colonies/js-logger](https://github.com/MapColonies/js-logger)

- OpenAPI request validation

- config load with [node-config](https://www.npmjs.com/package/node-config)

- Tracing and metrics by [@map-colonies/telemetry](https://github.com/MapColonies/telemetry)

- github templates

- bug report

- feature request

- pull request

- github actions

- on pull_request

- LGTM

- test

- lint

- snyk

## API
Checkout the OpenAPI spec [here](/openapi3.yaml)

## Helm chart

The service's chart is in [helm](/helm).

### Blackbox probing

The chart can probe the service from the central Prometheus and alert in Grafana when it is down, slow, or its
certificate is about to expire. It uses [blackbox-lib](https://github.com/MapColonies/helm-charts-new/tree/master/charts/blackbox-lib)
and, optionally, [blackbox-exporter](https://github.com/MapColonies/helm-charts-new/tree/master/charts/blackbox-exporter).
It is off by default, and the default render is the same as without it. `blackbox.customExporter.enabled` is a separate
switch: it deploys the exporter even when `blackbox.enabled` or the chart's own `enabled` is `false`.

```yaml
blackbox:
  enabled: true            # probe /liveness on the Service through the central exporter
  target:
    host: my-service.apps.example.com   # optional: probe the Route instead of the Service
  alerts:
    enabled: true          # availability is on; latency and sslExpiry are opt-in
    rules:
      latency:
        enabled: true
        maxSeconds: 0.5
      sslExpiry:
        enabled: true      # needs an HTTPS target, such as the Route in target.host
```

- `blackbox.enabled` adds `prometheus.io/probe*` annotations to the Service. The central Prometheus discovers it and probes it.
- `blackbox.alerts.enabled` renders the ConfigMap `<release>-<chart>-blackbox-alerts`, labeled
  `mapcolonies.io/grafana-alerts: "true"`, with alert rules for the team in `mclabels.owner`. Grafana only loads it
  from namespaces in its alerts sidecar `searchNamespace`, and the team needs its own contact point there, or the
  alerts go to the default receiver.
- To remove the alerts, first deploy with every rule disabled, then remove `blackbox.alerts`. Grafana keeps
  provisioned rules that only disappear from the ConfigMap.
- For status code, body regex or header checks, set `blackbox.module` and `blackbox.customExporter.enabled: true`.
  This deploys an exporter next to the service. It leaves the UID to OpenShift's `restricted` SCC
  (`runAsNonRoot` without `runAsUser`), so on plain Kubernetes its pod fails with `CreateContainerConfigError`.
  The subchart reads only its own values and `global`. Set `mapcolonies.io/owner` in
  `blackbox.customExporter.podLabels`, and the registry, pull secret and environment under `global.cloudProvider` and
  `global.mclabels`: the chart-level `cloudProvider` and `mclabels` don't reach it.

Full examples: [blackbox-values.yaml](/helm/ci/blackbox-values.yaml) (central exporter) and
[blackbox-custom-exporter-values.yaml](/helm/ci/blackbox-custom-exporter-values.yaml) (own exporter). All keys
are in the two charts' READMEs.

## Installation

Install deps with npm

```bash
npm install
```

## Run Locally

Clone the project

```bash

git clone https://link-to-project

```

Go to the project directory

```bash

cd my-project

```

Install dependencies

```bash

npm install

```

Start the server

```bash

npm run start

```

## Running Tests

To run tests, run the following command

```bash

npm run test

```

To only run unit tests:
```bash
npm run test:unit
```

To only run integration tests:
```bash
npm run test:integration
```
