export default class {
 onStepBegin(test,result,step){if(step.category==='pw:api')console.log('PR46_ACTION_BEGIN',JSON.stringify({test:test.title,line:step.location?.line,title:step.title,at:Date.now()}));}
 onStepEnd(test,result,step){if(step.category==='pw:api')console.log('PR46_ACTION_END',JSON.stringify({test:test.title,line:step.location?.line,title:step.title,duration:step.duration,error:step.error?.message}));}
 onTestEnd(test,result){console.log('PR46_TEST_END',JSON.stringify({test:test.title,status:result.status,duration:result.duration}));}
}
