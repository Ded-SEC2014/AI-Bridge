# AI Bridge — Fase 5: AI Manager (base de gestão de credenciais)

## O que esta versão acrescenta
- Nova secção **AI Manager** na navegação.
- Gestão de credenciais para OpenAI, Anthropic e Google Gemini.
- As chaves são enviadas do renderer para o processo principal através de IPC e encriptadas com `safeStorage` do Electron antes de serem guardadas em `userData/ai-provider-credentials.json`.
- A interface apenas recebe o estado configurado/não configurado; nunca recebe novamente o valor da chave.
- É possível substituir ou remover uma credencial.

## Limitação importante desta etapa
Esta é a base de gestão segura das credenciais. **O chat e as chamadas às APIs ainda não estão implementados nesta versão.** Não apresenta uma credencial guardada como se a ligação tivesse sido testada.

## Instalação
1. Fecha o AI Bridge e faz uma cópia de segurança da pasta atual.
2. Extrai este ZIP numa pasta nova.
3. Abre a pasta no VS Code.
4. Executa `npm.cmd install`.
5. Executa `npm.cmd run typecheck`.
6. Executa `npm.cmd run build`.
7. Executa `npm.cmd run dev`.

## Teste recomendado
- Abre AI Manager.
- Seleciona um fornecedor.
- Se já tiveres uma chave oficial, guarda-a e confirma que o estado muda para “Chave guardada”. Não mostres nem partilhes a chave em capturas de ecrã.
- Fecha e reabre a aplicação; confirma que o estado permanece.
- Remove a credencial e confirma que o estado muda para “Não configurado”.

## Custos e segurança
As APIs podem ter faturação separada das subscrições ChatGPT/Claude/Gemini. Antes de criar ou usar uma chave ou ativar faturação, confirma com o responsável pela conta. Não coloques chaves em código, Git, screenshots ou mensagens.
