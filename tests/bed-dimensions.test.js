import test from 'node:test';import assert from 'node:assert/strict';
import {bedDimensionGuides,dimensionReferencePlate,rectanglesOverlap} from '../src/lib/bed-dimensions.js';
test('rectangular bed displays true X and Y span, not Z or model size',()=>{
 const [x,y]=bedDimensionGuides([220,215,245]);assert.equal(x.label,'X 220 mm');assert.equal(y.label,'Y 215 mm');assert.equal(x.segments[0][3]-x.segments[0][0],220);assert.equal(y.segments[0][4]-y.segments[0][1],215);assert.ok(x.position[1]<-107.5);assert.ok(y.position[0]>110);
});
test('custom sizes and non-origin plates use their own dimensions and center',()=>{
 const [x,y]=bedDimensionGuides([215.5,180,300],[400,-300,0]);assert.equal(x.label,'X 215.5 mm');assert.equal(x.position[0],400);assert.equal(y.position[1],-300);
});
test('multi-bed overview selects the front right reference',()=>{
 const plates=[{center:[-100,100,0]},{center:[-100,-100,0]},{center:[100,-100,0]}];assert.equal(dimensionReferencePlate(plates),plates[2]);assert.deepEqual(dimensionReferencePlate(null).center,[0,0,0]);
});

test('bed labels hide on model overlap, including a small safety margin',()=>{
 const model={left:10,right:30,top:10,bottom:30};
 assert.equal(rectanglesOverlap(model,{left:25,right:40,top:15,bottom:25}),true);
 assert.equal(rectanglesOverlap(model,{left:35,right:45,top:15,bottom:25},2),false);
 assert.equal(rectanglesOverlap(model,{left:31,right:45,top:15,bottom:25},2),true);
});
