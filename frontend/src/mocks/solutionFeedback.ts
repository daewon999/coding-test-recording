import type { SolutionFeedback } from '../types/feedback';

// 화면 확인용 고정 예시. 실제 풀이를 읽거나 외부 API를 호출하지 않는다.
export const sampleSolutionFeedback: SolutionFeedback = {
  approach: '배열을 한 번 순회하며 현재까지의 최댓값을 갱신하는 풀이입니다.',
  complexity: {
    time: 'O(N)',
    space: 'O(1)',
    reasoning: '원소 N개를 각각 한 번 확인하고, 최댓값을 저장할 변수 하나를 사용합니다. 입력 배열의 저장 공간은 제외한 분석입니다.',
  },
  improvements: [
    '최댓값을 0으로 초기화하면 모든 원소가 음수인 경우 잘못된 결과가 나올 수 있습니다. 첫 번째 원소로 초기화하는 방법을 고려하세요.',
    '빈 배열이 들어올 수 있는지 문제 조건을 확인하고, 가능하다면 별도로 처리하세요.',
  ],
  edgeCases: ['원소가 하나인 배열', '모든 원소가 음수인 배열', '같은 값만 반복되는 배열'],
  limitations: [
    '배열 최댓값 찾기 문제를 가정한 고정 예시이며, 현재 저장된 코드에 대한 분석이 아닙니다.',
    '코드 실행이나 채점을 수행하지 않았습니다.',
  ],
};
