# AI Bridge — atualização da Fase 6 (Live Mode)

## O que foi acrescentado

- **Testar ligação** no AI Manager. Antes de executar, a aplicação pede confirmação e avisa que o pedido pode gerar custos. O teste usa uma mensagem curta através da credencial guardada.
- **Modo de demonstração** no Chat Unificado. Quando ativado, as respostas são simulações locais; não chama OpenAI, Anthropic ou Google e não envia o contexto do projeto.
- Indicador visível **DEMO** ou **LIVE** no Chat Unificado.
- A função de teste passa pelo processo principal do Electron; a chave API continua fora do renderer.

## Como atualizar no Windows

1. Fecha o AI Bridge.
2. Faz uma cópia de segurança da pasta atual do projeto.
3. Extrai o conteúdo deste ZIP.
4. Substitui os ficheiros do projeto pelos ficheiros desta versão (mantém a tua pasta `node_modules` se já existir).
5. Abre o terminal na pasta `AI-Bridge` e executa:

```powershell
npm.cmd install
npm.cmd run typecheck
npm.cmd run build
npm.cmd run dev
```

6. No AI Manager, escolhe um fornecedor com credencial guardada e usa **Testar ligação**. Lê o aviso de custos antes de confirmar.
7. No Chat Unificado, ativa **Modo de demonstração** para testar a interface sem chamadas externas.

## Importante

- O estado “Chave guardada” só indica que existe uma credencial guardada. A ligação só fica confirmada depois de um teste real bem-sucedido.
- Os pedidos LIVE podem ter custos cobrados pelo fornecedor. Usa apenas uma conta e chave com autorização do responsável pela conta.
- Nunca partilhes a chave API em mensagens ou capturas de ecrã.
- O teste de ligação utiliza os modelos de teste definidos atualmente no projeto; se o fornecedor deixar de disponibilizar um desses modelos, o teste pode falhar mesmo que a chave esteja correta.
- A compilação não foi validada neste ambiente porque a instalação das dependências excedeu o tempo limite. Os ficheiros JavaScript do Electron passaram na verificação de sintaxe (`node --check`). Executa os comandos acima no teu PC para validar TypeScript e Vite.
