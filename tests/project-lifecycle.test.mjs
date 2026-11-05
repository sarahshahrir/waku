import {test} from 'node:test';
import assert from 'node:assert/strict';
import {archiveProject,restoreProject,deleteProject} from '../src/project-lifecycle.mjs';
test('archive and restore preserve project records and history',()=>{
 const p={id:'a',name:'Alpha',deliveryRecords:{tests:[{title:'Login'}]},reportSnapshots:[{id:'review'}]};
 archiveProject(p,'sarah',100);assert.equal(p.archivedAt,100);assert.equal(p.archivedBy,'sarah');
 restoreProject(p);assert.equal(p.archivedAt,undefined);assert.equal(p.deliveryRecords.tests.length,1);assert.equal(p.reportSnapshots[0].id,'review');
});
test('deletion requires exact project name and cannot alter state on a mismatch',()=>{
 const state={projects:[{id:'a',name:'Alpha'}],tasks:[{id:'t1',project:'a'}]},before=JSON.stringify(state);
 assert.throws(()=>deleteProject(state,'a','alpha'),/exactly/);assert.equal(JSON.stringify(state),before);
 assert.throws(()=>deleteProject(state,'missing','Alpha'),/not found/);
});
test('delete removes only chosen project and tasks, and repairs cross-project references',()=>{
 const state={projects:[{id:'a',name:'Alpha',reportSnapshots:[{id:'review'}]},{id:'b',name:'Beta'}],tasks:[{id:'t1',project:'a'},{id:'r1',project:'a',type:'request'},{id:'t2',project:'b',related:['t1','t3'],linkedTo:'t1'},{id:'t3',project:null,related:['r1']}]};
 const next=deleteProject(state,'a','Alpha');assert.deepEqual(next.projects.map(p=>p.id),['b']);assert.deepEqual(next.tasks.map(t=>t.id),['t2','t3']);assert.deepEqual(next.tasks[0].related,['t3']);assert.equal(next.tasks[0].linkedTo,null);assert.deepEqual(next.tasks[1].related,[]);assert.equal(state.projects.length,2);assert.deepEqual(state.tasks[2].related,['t1','t3']);
});
