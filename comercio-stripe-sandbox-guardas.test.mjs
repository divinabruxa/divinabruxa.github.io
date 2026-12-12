import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url));
function run(extra){return spawnSync(process.execPath,[path.join(root,'imperio-stripe-api-v1.mjs')],{cwd:root,encoding:'utf8',timeout:5000,env:{...process.env,IMPERIO_STRIPE_TEST_ONLY:'true',STRIPE_CLI_BINARY:'/nonexistent-do-not-run-stripe',...extra}});}
test('testes externos não executam sem autorização explícita de modo teste',()=>{
 const r=run({IMPERIO_STRIPE_TEST_ONLY:'false',IMPERIO_SANDBOX_CREDENTIALS:'/not-read.json'});
 assert.notEqual(r.status,0);assert.match(r.stderr,/explicit_test_configuration_required/);
});
test('credenciais no repositório são recusadas antes de serem lidas',()=>{
 const r=run({IMPERIO_SANDBOX_CREDENTIALS:path.join(root,'credentials-must-not-exist.json')});
 assert.notEqual(r.status,0);assert.match(r.stderr,/credentials_must_stay_outside_repository/);
});
test('chave real é recusada antes de invocar a CLI',()=>{
 const dir=mkdtempSync(path.join(tmpdir(),'imperio-guard-'));
 try{const p=path.join(dir,'fixture.json');writeFileSync(p,JSON.stringify({secret_key:'sk_live_example',account_id:'acct_Fixture123',expires_at:'2099-01-01'}),{mode:0o600});
 const r=run({IMPERIO_SANDBOX_CREDENTIALS:p});assert.notEqual(r.status,0);assert.match(r.stderr,/test_key_required/);assert.doesNotMatch(r.stderr,/spawnSync.*ENOENT/);
 }finally{rmSync(dir,{recursive:true,force:true});}
});
test('sandbox expirado é recusado antes de invocar a CLI',()=>{
 const dir=mkdtempSync(path.join(tmpdir(),'imperio-guard-'));
 try{const p=path.join(dir,'fixture.json');writeFileSync(p,JSON.stringify({secret_key:'rkcs_test_example',account_id:'acct_Fixture123',expires_at:'2000-01-01'}),{mode:0o600});
 for(const expires_at of ['2000-01-01','not-a-date']){writeFileSync(p,JSON.stringify({secret_key:'rkcs_test_example',account_id:'acct_Fixture123',expires_at}),{mode:0o600});const r=run({IMPERIO_SANDBOX_CREDENTIALS:p});assert.notEqual(r.status,0);assert.match(r.stderr,/temporary_sandbox_expired/);assert.doesNotMatch(r.stderr,/spawnSync.*ENOENT/);}
 }finally{rmSync(dir,{recursive:true,force:true});}
});
