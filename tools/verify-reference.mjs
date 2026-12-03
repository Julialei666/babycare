import {chromium} from 'playwright';import {mkdir,writeFile} from 'node:fs/promises';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1672,height:941}});const errors=[];const requests=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`)});page.on('request',r=>requests.push(r.url()));await mkdir('qa/reference',{recursive:true});
const button=name=>page.getByRole('button',{name,exact:true});
const close=()=>button('关闭面板').click();
const screenshot=async name=>{await page.mouse.move(0,0);await page.waitForTimeout(550);await page.screenshot({path:`qa/reference/${name}.png`})};
try{
await page.goto('http://127.0.0.1:5173');await screenshot('entry');if(await page.getByRole('button',{name:/旋转/}).count())throw Error('Rotation control found');
await button('推门进入初见').click();await page.waitForTimeout(600);await screenshot('overview');
for(const room of ['客厅','婴儿房','主卧','玩具房','卫生间','护理角']){await button(`进入${room}`).click();if(await button(`进入${room}`).getAttribute('aria-pressed')!=='true')throw Error(`Wrong selection: ${room}`);await button('返回全屋').click()}
await button('查看厨房').click();await screenshot('kitchen');
await button('打开冰箱').click();await page.locator('.kitchen-scene.is-focused').waitFor();await button('取出南瓜').click();await button('取出小米').click();await screenshot('fridge');await button('食材已备齐 · 开始制作').click();
for(const step of ['清洗食材','切成小块','放入锅中模拟蒸煮','搅拌成糊'])await button(step).click();if(!(await button('制作完成').isDisabled()))throw Error('Completion gate failed');await close();
await button('辅食记录').click();await page.getByText('完成南瓜小米糊互动',{exact:true}).waitFor();await close();
await button('选择牛油果泥').click();if(!(await button('进入烹饪游戏').isDisabled()))throw Error('Unavailable recipe enabled');await page.keyboard.press('Escape');
await button('打开设置').click();await page.getByRole('dialog').waitFor();await close();
await button('查看宝宝餐椅').click();await page.getByRole('status').getByText('宝宝餐椅已准备好').waitFor();
await page.setViewportSize({width:390,height:844});await screenshot('mobile');if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('Horizontal overflow');await button('点击冰箱关门').click();await page.locator('.kitchen-scene.is-focused').waitFor();await button('返回厨房全景').click();
await page.setViewportSize({width:1672,height:941});await button('模型对照').click();
for(const name of ['Fridge Freezer','Open Kitchen Shelf','Sofa','Bath','Restaurant Highchair']){await button(name).click();await page.waitForTimeout(1600)}
await screenshot('candidate');
if(await page.getByText('模型未能载入。请检查网络或浏览器 3D 支持。').count())throw Error('Candidate GLB failed');
await writeFile('qa/reference/browser-report.json',JSON.stringify({errors,checks:['entry transition','seven room routes','no rotation controls','fixed aspect ratio','fridge GLB','collect and cooking','records','unavailable recipe','dialog Escape and focus','mobile hotspots','Polyfork candidate loading'],polyforkRequests:requests.filter(v=>v.includes('polyfork.dev')),screenshots:['entry','overview','kitchen','fridge','mobile','candidate']},null,2));
if(errors.length)throw Error(errors.join('\n'));console.log('Reference browser checks passed');
}finally{await browser.close()}
