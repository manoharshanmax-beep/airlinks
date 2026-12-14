import test from "node:test";
import assert from "node:assert/strict";
import handler from "../api/index.js";
test("sandbox login, fare and isolation", async t=>{
  if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) return t.skip();
  const call=(path,body,cookie="")=>handler(new Request("https://example.test/api?route="+path,{
    method:body?"POST":"GET",headers:{cookie,origin:"https://example.test"},body:JSON.stringify(body)
  }));
  const email="demo@airlinks.example";
  const trip={key:"example",name:"Test",email,kind:"Booking",destination:"Bali",packageId:"bali-discovery",adults:1,children:1,start:"2099-01-01",total:1};
  assert.equal((await call("requests",trip)).status,401);
  const login=await call("auth/login",{email,password:"Travel1234"});
  const cookie=login.headers.get("set-cookie");
  assert.equal((await (await call("session",undefined,cookie)).json()).user.email,email);
  const result=await (await call("requests",trip,cookie)).json();
  assert.equal(result.total,94350);
  assert.equal(result.status,"Confirmed");
  assert.equal((await call("admin/requests",undefined,cookie)).status,403);
});
