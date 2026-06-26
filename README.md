# Health Agent 30s

Agente simples que fica sempre ligado e chama uma rota `/health` a cada 30 segundos.

## Variaveis

```text
TARGET_HEALTH_URL=https://teu-servico.onrender.com/health
PING_INTERVAL_MS=30000
PING_TIMEOUT_MS=10000
PORT=3000
```

## Rodar local

```bash
npm install
npm start
```

## Hospedar

Este projeto precisa rodar como processo sempre ligado. Pode ser hospedado como:

- Render Background Worker ou Web Service pago
- Railway service
- Fly.io app
- AWS EC2/ECS/App Runner
- Qualquer VPS pequena

Evite serverless/cron para 30 segundos, porque a maioria dos agendadores tem limite minimo de 1 minuto ou mais.

## Endpoint do agente

```http
GET /
```

Mostra o estado do agente, ultimo ping e total de falhas.

```http
GET /health
```

Mostra se o proprio agente esta vivo.
# health-agent-30s
# health-agent-30s
# health-agent-30s
