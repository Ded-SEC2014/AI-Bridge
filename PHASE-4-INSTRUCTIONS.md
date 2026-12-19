# AI Bridge — Fase 4: Smart Project Memory

## O que mudou
- A memória de cada projeto passa a ter sete categorias: Objetivos, Tecnologias, Decisões técnicas, Progresso, Problemas conhecidos, Tarefas pendentes e Histórico.
- As categorias são guardadas no mesmo registo do projeto na base de dados SQLite existente.
- A exportação de contexto para Claude, ChatGPT, Gemini ou outra IA inclui as sete categorias.
- As notas antigas continuam no campo separado «Notas antigas (preservadas)» e também são incluídas no contexto exportado.
- Não foram adicionadas dependências novas nem chamadas de rede.

## Atualização segura
1. Fecha completamente o AI Bridge.
2. Faz uma cópia da pasta atual do projeto.
3. Extrai este ZIP para uma pasta nova `AI-Bridge` (não sobreponhas a cópia de segurança).
4. Abre a nova pasta no VS Code.
5. No terminal, executa um comando de cada vez:

```powershell
npm.cmd install
npm.cmd run typecheck
npm.cmd run build
npm.cmd run dev
```

## Testes obrigatórios
1. Abre um projeto antigo e confirma que as notas antigas continuam visíveis na secção «Notas antigas (preservadas)».
2. Preenche duas ou mais categorias da memória inteligente e clica «Guardar memória».
3. Fecha completamente a aplicação e volta a abri-la.
4. Confirma que as categorias e as notas antigas continuam preenchidas.
5. Clica «Preparar contexto para outra IA» e confirma que as categorias aparecem no documento.
6. Descarrega o Markdown e confirma que inclui a memória organizada e as notas antigas.

## Notas
- Os campos novos são opcionais; não é necessário preencher tudo de uma vez.
- Projetos existentes sem `smartMemory` continuam compatíveis. Os dados antigos não são apagados nem convertidos de forma destrutiva.
- A aplicação ainda não envia contexto automaticamente para serviços externos.
