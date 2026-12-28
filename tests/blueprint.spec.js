const { test, expect } = require('@playwright/test');
test('identidade, orientação local, navegação móvel e privacidade do RPD', async ({page}) => {
  const external = [];
  page.on('request', r => { if (!r.url().startsWith('http://127.0.0.1:4173/')) external.push(r.url()); });
  await page.goto('/');
  await expect(page.getByRole('heading',{name:'Registro de Pensamentos Disfuncionais (RPD)',exact:true}).first()).toBeVisible();
  await expect(page.locator('.rm-footer-brand')).toHaveText('Richelmy Murta | Psicologia Clínica');
  await expect(page.locator('.rm-footer-motto')).toHaveCount(0);
  await expect(page.locator('.rpd-footer-nav a')).toHaveText(['Início','Registrar','Evolução','Áudios']);
  await expect(page.locator('.rpd-footer-nav svg')).toHaveCount(4);
  await expect(page.locator('#rpdTutorial')).toHaveAttribute('preload','none');
  await expect(page.locator('#rpdTutorial source')).toHaveAttribute('src','assets/rpd-tutorial.mp4');
  await expect(page.locator('#rpdTutorial track')).toHaveAttribute('srclang','pt-BR');
  await expect(page.locator('#rpdTutorial')).not.toHaveAttribute('autoplay','');
  await expect(page.locator('script[src*="ric-analytics"]')).toHaveCount(0);
  await page.locator('#nav-toggle').click();
  await expect(page.locator('#navigation')).toBeVisible();
  await page.locator('#navigation a[href="#form-area"]').click();
  await expect(page.locator('#navigation')).toBeHidden();
  await page.locator('#situation').fill('EXEMPLO FICTÍCIO');
  await page.waitForTimeout(250);
  expect(external).toEqual([]);
  await expect(page.locator('body')).not.toContainText(/Oceano Azul|DEOA E2E/);
});
test('evolução só é guardada por escolha explícita e pode ser apagada', async ({page}) => {
  await page.goto('/');
  const key='rpd.evolution.session.v1';
  await page.locator('#modeEssential').check({force:true});
  await page.locator('#situation').fill('Exemplo fictício.');
  await page.locator('.step[data-step="1"] .next').click();
  await expect(page.locator('.step[data-step="2"]')).toBeVisible();
  await page.locator('#emotion_0').check({force:true});
  await page.locator('#before').focus();
  await page.locator('#before').press('ArrowRight');
  await page.locator('.step[data-step="2"] .next').click();
  await page.locator('#thought').fill('Pensamento fictício.');
  await page.locator('.step[data-step="3"] .next').click();
  await page.locator('.step[data-step="5"] .next').click();
  expect(await page.evaluate(k=>sessionStorage.getItem(k),key)).toBeNull();
  await page.locator('#saveEvolution').click();
  const saved=await page.evaluate(k=>sessionStorage.getItem(k),key);
  expect(saved).not.toContain('fictício');
  expect(JSON.parse(saved)[0].values[0]).toBe(51);
  await page.locator('#clearEvolution').click();
  expect(await page.evaluate(k=>sessionStorage.getItem(k),key)).toBeNull();
});

test('atalhos de rodapé funcionam na tela móvel e preservam o registro', async ({page}) => {
  await page.goto('/');
  const nav=page.getByRole('navigation',{name:'Atalhos do RPD'});
  await expect(nav).toHaveCSS('position','fixed');
  for (const [label,hash] of [['Registrar','#form-area'],['Evolução','#evolucao'],['Áudios','#rpd-audio'],['Início','#topo']]) {
    await nav.getByRole('link',{name:label,exact:true}).click();
    await expect(page).toHaveURL(new RegExp(hash+'$'));
    await expect(page.locator(hash)).toBeVisible();
    if(label==='Registrar') await page.locator('#situation').fill('Rascunho fictício');
  }
  await nav.getByRole('link',{name:'Registrar'}).click();
  await expect(page.locator('#situation')).toHaveValue('Rascunho fictício');
  await page.goto('/privacidade.html');
  await expect(page.locator('.rpd-footer-nav a')).toHaveText(['Início','Registrar','Evolução','Áudios']);
  await expect(page.locator('.rm-footer-motto')).toHaveCount(0);
  await page.getByRole('navigation',{name:'Atalhos do RPD'}).getByRole('link',{name:'Áudios'}).click();
  await expect(page).toHaveURL(/#rpd-audio$/);
});
test('rodapé no desktop tem quatro ícones sem sobrepor conteúdo', async ({page}) => {
  await page.setViewportSize({width:1366,height:768});
  await page.goto('/');
  const nav=page.getByRole('navigation',{name:'Atalhos do RPD'});
  await expect(nav).toHaveCSS('position','static');
  await expect(nav.locator('a')).toHaveCount(4);
  await expect(nav.locator('svg')).toHaveCount(4);
});
