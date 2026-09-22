const path=require('node:path');
const root=path.resolve(__dirname,'../../../../speechrelay-play');
const {defineConfig,devices}=require(root+'/node_modules/@playwright/test');
module.exports=defineConfig({testDir:root+'/e2e',fullyParallel:false,workers:1,reporter:'list',outputDir:path.join(__dirname,'playwright-results'),use:{baseURL:'http://127.0.0.1:3241',trace:'retain-on-failure',launchOptions:{args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--autoplay-policy=no-user-gesture-required']}},projects:[{name:'chromium',use:{...devices['Desktop Chrome']}}]});
