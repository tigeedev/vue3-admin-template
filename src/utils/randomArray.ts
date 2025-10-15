/**
 * 生成从 1 到 96 的数字的数组
 * @returns [1, 2, ... , 96]
 */
export function generateNumberData(): number[] {
	return Array.from({length: 96}, (_, index) => index + 1);
}


/**
 * 生成一个长度和最大数值都可配置的随机数数组
 * @param length 数组的长度，默认为100
 * @param maxValue 数值的最大可能值，默认为300
 * @returns [1, 2, ... , 100]
 */
export function generateRandomData(length = 100, maxValue = 300): number[] {
  return Array.from({length: length}, () => Math.floor(Math.random() * maxValue) + 1);
}
