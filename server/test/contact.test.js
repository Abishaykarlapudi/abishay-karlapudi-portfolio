import test from 'node:test';
import assert from 'node:assert/strict';
import { isEmail, parseContact, mailConfig, sendContactNotice, makeLimiter } from '../contact.js';

const form = { name:' Demo Visitor ', email:'visitor@example.test', subject:'Portfolio inquiry', message:'Test message\nSecond line.' };
const fixture = { PORTFOLIO_MAIL_FROM:'sender@example.test',PORTFOLIO_CONTACT_INBOX:'owner@example.test',PORTFOLIO_BREVO_API_KEY:'mock-key' };

test('validates field types, lengths and reply address', () => {
  assert.equal(parseContact(form).name,'Demo Visitor');
  assert.equal(parseContact({...form,email:'no-address'}),null);
  assert.equal(parseContact({...form,subject:'Hi\nthere'}),null);
  assert.equal(parseContact({...form,message:'x'.repeat(3001)}),null);
  assert.equal(isEmail('someone@example.test'),true);
  assert.equal(mailConfig({...fixture,PORTFOLIO_BREVO_API_KEY:''}),null);
});
test('only the configured owner gets the email; the visitor is reply-to', async () => {
  const result=await sendContactNotice(mailConfig(fixture),parseContact(form),async(url,args)=>{
    assert.equal(url,'https://api.brevo.com/v3/smtp/email');
    const p=JSON.parse(args.body);
    assert.deepEqual(p.to,[{email:'owner@example.test'}]);
    assert.equal(p.replyTo.email,'visitor@example.test');
    assert.equal(p.sender.email,'sender@example.test');
    assert.match(p.textContent,/Test message/);
    assert.equal(p.htmlContent,undefined);
    assert.equal(p.subject,'New portfolio contact message');
    return {status:201};
  });
  assert.equal(result.ok,true);
});
test('distinguishes provider throttle, credential failure and unknown outcome',async()=>{
  const config=mailConfig(fixture);
  assert.deepEqual(await sendContactNotice(config,form,async()=>({status:429})),{ok:false,retry:true,providerStatus:429});
  assert.deepEqual(await sendContactNotice(config,form,async()=>({status:401})),{ok:false,retry:false,providerStatus:401});
  assert.deepEqual(await sendContactNotice(config,form,async()=>{throw Error('private response')}),{ok:false,retry:false,providerStatus:'network-unknown'});
});
test('rate limiter resets and bounds the total sends',()=>{
  let now=0;const allow=makeLimiter({windowMs:1000,perClient:1,globalMax:2,clock:()=>now});
  assert.equal(allow('a'),0);assert.equal(allow('a'),1);assert.equal(allow('b'),0);assert.equal(allow('c'),1);
  now=1001;assert.equal(allow('c'),0);
});
