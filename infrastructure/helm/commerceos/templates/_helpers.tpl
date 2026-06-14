{{/*
=============================================================================
ShopBD CommerceOS - Helm Helpers
=============================================================================
Common template helpers for consistent labeling, naming, and selectors.
*/}}

{{/*
Expand the name of the chart.
*/}}
{{- define "commerceos.name" -}}
{{- default .Chart.Name .Values.nameOverride | trunc 63 | trimSuffix "-" }}
{{- end }}

{{/*
Create a default fully qualified app name.
*/}}
{{- define "commerceos.fullname" -}}
{{- if .Values.fullnameOverride }}
{{- .Values.fullnameOverride | trunc 63 | trimSuffix "-" }}
{{- else }}
{{- $name := default .Chart.Name .Values.nameOverride }}
{{- if contains $name .Release.Name }}
{{- .Release.Name | trunc 63 | trimSuffix "-" }}
{{- else }}
{{- printf "%s-%s" .Release.Name $name | trunc 63 | trimSuffix "-" }}
{{- end }}
{{- end }}
{{- end }}

{{/*
Create chart name and version as used by the chart label.
*/}}
{{- define "commerceos.chart" -}}
{{- printf "%s-%s" .Chart.Name .Chart.Version | replace "+" "_" | trunc 63 | trimSuffix "-" }}
{{- end }}

{{/*
Common labels applied to every resource.
*/}}
{{- define "commerceos.labels" -}}
helm.sh/chart: {{ include "commerceos.chart" . }}
{{ include "commerceos.selectorLabels" . }}
{{- if .Chart.AppVersion }}
app.kubernetes.io/version: {{ .Chart.AppVersion | quote }}
{{- end }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
app.kubernetes.io/part-of: commerceos-platform
environment: {{ .Values.global.environment | default "production" }}
{{- end }}

{{/*
Selector labels used in matchLabels and pod templates.
*/}}
{{- define "commerceos.selectorLabels" -}}
app.kubernetes.io/name: {{ include "commerceos.name" . }}
app.kubernetes.io/instance: {{ .Release.Name }}
{{- end }}

{{/*
Service account name.
*/}}
{{- define "commerceos.serviceAccountName" -}}
{{- if .Values.serviceAccount.create }}
{{- default (include "commerceos.fullname" .) .Values.serviceAccount.name }}
{{- else }}
{{- default "default" .Values.serviceAccount.name }}
{{- end }}
{{- end }}

{{/*
Image reference with registry, repository, tag, and digest support.
*/}}
{{- define "commerceos.image" -}}
{{- $registry := .Values.global.imageRegistry | default .Values.image.registry | default "" }}
{{- $repository := .Values.image.repository }}
{{- if .Values.image.digest }}
{{- if $registry }}
{{- printf "%s/%s@%s" $registry $repository .Values.image.digest }}
{{- else }}
{{- printf "%s@%s" $repository .Values.image.digest }}
{{- end }}
{{- else }}
{{- $tag := .Values.image.tag | default .Chart.AppVersion }}
{{- if $registry }}
{{- printf "%s/%s:%s" $registry $repository $tag }}
{{- else }}
{{- printf "%s:%s" $repository $tag }}
{{- end }}
{{- end }}
{{- end }}

{{/*
Database URL - construct from secrets if individual params provided.
*/}}
{{- define "commerceos.databaseUrl" -}}
{{- .Values.secrets.DATABASE_URL | default (printf "postgresql://%s:%s@%s:%s/%s" .Values.secrets.DB_USER .Values.secrets.DB_PASSWORD .Values.secrets.DB_HOST (.Values.secrets.DB_PORT | default "5432" | toString) .Values.secrets.DB_NAME) }}
{{- end }}

{{/*
Redis URL - construct from secrets if individual params provided.
*/}}
{{- define "commerceos.redisUrl" -}}
{{- .Values.secrets.REDIS_URL | default (printf "redis://:%s@%s:%s/0" .Values.secrets.REDIS_PASSWORD .Values.secrets.REDIS_HOST (.Values.secrets.REDIS_PORT | default "6379" | toString)) }}
{{- end }}

{{/*
Generate the hostname for the application.
*/}}
{{- define "commerceos.host" -}}
{{- .Values.global.domain | default (printf "%s.example.com" (include "commerceos.name" .)) }}
{{- end }}
