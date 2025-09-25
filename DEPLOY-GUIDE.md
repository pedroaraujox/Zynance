# 🚀 Guia de Deploy - Gestor Financeiro MVP

## Opção 1: Deploy com Vercel (Recomendado)

### Pré-requisitos
- [ ] Conta no GitHub
- [ ] Conta no Vercel (gratuita)
- [ ] Projeto commitado no GitHub

### Passo a Passo

#### 1. Preparar o Repositório GitHub
```bash
# Se ainda não tem repositório GitHub:
git init
git add .
git commit -m "MVP ready for deployment"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/gestor-financeiro.git
git push -u origin main
```

#### 2. Deploy no Vercel
1. Acesse [vercel.com](https://vercel.com)
2. Faça login com GitHub
3. Clique em "New Project"
4. Selecione seu repositório `gestor-financeiro`
5. Configure:
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
6. Clique em "Deploy"

#### 3. Configurar Variáveis de Ambiente (se necessário)
- No dashboard do Vercel > Settings > Environment Variables
- Adicione suas variáveis do Firebase se necessário

### Resultado
- ✅ URL pública: `https://gestor-financeiro-xxx.vercel.app`
- ✅ Deploy automático a cada push
- ✅ HTTPS automático
- ✅ CDN global

---

## Opção 2: Deploy com Netlify

### Passo a Passo
1. Acesse [netlify.com](https://netlify.com)
2. Faça login com GitHub
3. "New site from Git" > GitHub
4. Selecione o repositório
5. Configure:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
6. Deploy

---

## Opção 3: GitHub Pages

### Configuração
1. No seu repositório GitHub
2. Settings > Pages
3. Source: GitHub Actions
4. Criar `.github/workflows/deploy.yml`:

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [ main ]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v2
    
    - name: Setup Node.js
      uses: actions/setup-node@v2
      with:
        node-version: '18'
        
    - name: Install dependencies
      run: npm ci
      
    - name: Build
      run: npm run build
      
    - name: Deploy to GitHub Pages
      uses: peaceiris/actions-gh-pages@v3
      with:
        github_token: ${{ secrets.GITHUB_TOKEN }}
        publish_dir: ./dist
```

---

## 🔧 Configurações Importantes

### 1. Configurar Base URL (se necessário)
No `vite.config.js`:
```javascript
export default defineConfig({
  plugins: [react()],
  base: '/', // Para Vercel/Netlify
  // base: '/gestor-financeiro/', // Para GitHub Pages
})
```

### 2. Configurar Firebase para Produção
- Criar projeto Firebase para produção
- Atualizar configurações no `src/config/firebase.js`
- Configurar domínio autorizado no Firebase Console

### 3. Testar Build Local
```bash
npm run build
npm run preview
```

---

## 📱 Compartilhamento com Usuários

### Após Deploy:
1. **URL Pública**: `https://seu-app.vercel.app`
2. **Instruções para usuários**:
   - Acesse a URL
   - Crie uma conta
   - Teste as funcionalidades
   - Reporte bugs/sugestões

### Feedback dos Usuários:
- Criar formulário de feedback
- Monitorar erros no console
- Coletar métricas de uso

---

## 🚨 Checklist Final

- [ ] Build funcionando localmente
- [ ] Repositório GitHub atualizado
- [ ] Deploy realizado com sucesso
- [ ] URL pública funcionando
- [ ] Firebase configurado para produção
- [ ] Teste completo da aplicação online
- [ ] Instruções para usuários preparadas

---

## 🆘 Troubleshooting

### Erro de Build
- Verificar dependências: `npm install`
- Limpar cache: `npm run build --force`

### Erro de Firebase
- Verificar configurações de produção
- Configurar domínio autorizado

### Erro 404 em Rotas
- Configurar redirects no Vercel/Netlify
- Adicionar `_redirects` ou `vercel.json`