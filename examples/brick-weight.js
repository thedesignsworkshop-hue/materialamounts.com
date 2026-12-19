// Small example from Material Amounts
// Live calculator: https://materialamounts.com/calculators/brick-weight/

const BRICK_WEIGHTS = {
  usModularLb: 4.3,
  ukClayKg: 2.2,
};

function brickWeight(count, weightPerBrick) {
  if (!Number.isFinite(count) || count < 0) throw new Error('count must be zero or more');
  return count * weightPerBrick;
}

console.log('100 US modular bricks:', brickWeight(100, BRICK_WEIGHTS.usModularLb), 'lb');
console.log('100 UK clay bricks:', brickWeight(100, BRICK_WEIGHTS.ukClayKg), 'kg');
