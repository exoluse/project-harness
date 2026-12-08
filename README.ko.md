# Project Harness

[English](README.md) | **한국어**

<a id="무엇을-위한-프로젝트인가"></a>

Project Harness는 Codex나 Claude Code와 개발할 때 고객 요구사항을 설계·구현·검증까지 연결하는 Markdown 지침입니다. 다음 담당자는 프로젝트 문서와 Git 이력에서 합의한 동작, 실제 테스트 결과, 이어서 할 일을 찾을 수 있습니다.

![세 AI 에이전트가 한 작업대에서 같은 화면을 설계하고 구현하고 검증하는 모습](assets/project-harness-agents.png)

[시작하기](#시작하기) · [요청 예시](#이렇게-요청하면-됩니다) · [결과 읽기](#검증-결과-읽기) · [상세 문서](#상세-문서-안내)

<a id="실제로-시작하는-방법"></a>

## 시작하기

에이전트에게 공통 정책과 사용하는 도구의 시작 안내를 읽게 합니다. 빌드와 테스트는 프로젝트에서 쓰던 환경에서 진행합니다. [공통 정책](AGENTS.md) · [Codex](CODEX_START_PROMPT.md) · [Claude Code](CLAUDE.md)

<a id="계획-단계-영역을-말합니다"></a>

원하는 결과와 지켜야 할 조건, 이번에 어디까지 진행할지를 알려 주세요. 관련 코드나 문서의 위치를 안다면 함께 적어 주세요.

> 관리자 화면의 사용자 검색에 CSV 내보내기를 추가하고 싶어. ‘활성’ 필터를 선택하면 CSV에도 활성 사용자만 들어가야 해. 기존 접근 권한을 유지하고, 이번에는 요구사항·설계·구현 계획까지만 작성해 줘.

<a id="다른-프로젝트에-적용하기"></a>

<details>
<summary><strong>다른 프로젝트에 적용하기</strong> (처음 한 번 설정)</summary>

1. 이 저장소에서 버전 관리하는 파일을 `harness/`에 그대로 복사합니다. 프로젝트의 루트 지침 파일에 사본 경로와 원본 커밋을 적고, 프로젝트 고유 규칙은 프로젝트 쪽에 둡니다. [사본 도입과 갱신](docs/DATA_MODEL.md#harness-copy)
2. 사용하는 도구를 연결합니다. Codex에는 루트 `AGENTS.md`에서 `harness/AGENTS.md`와 `harness/CODEX_START_PROMPT.md`를 읽도록 안내합니다. Claude Code에는 루트 `CLAUDE.md`에서 `@harness/CLAUDE.md`를 가져옵니다. 공통 프로젝트 지침을 `AGENTS.md`에 뒀다면 `CLAUDE.md`에서 `@AGENTS.md`도 가져옵니다.
3. 루트 지침 파일 한 곳에 기술 스택, 코드 배치, 실제 빌드·테스트 명령과 실행 환경을 적습니다. 기록한 환경에서 검사가 실행되는지 확인하고, 프로젝트 개요와 진행 중인 작업의 재개 위치를 연결합니다. [프로젝트 진입 파일](docs/DATA_MODEL.md#project-instruction-files)

</details>

<a id="어떻게-진행되는가"></a>

## 개발 흐름

```mermaid
flowchart LR
    A["조사·요구사항"] --> B["설계·계획"]
    B --> C["구현"]
    C --> D["검증"]
    D -->|문제 발견| B
    D --> E["인수·전달"]
```

작고 되돌리기 쉬운 수정은 기대 결과, 바꿀 파일, 확인할 검사를 적은 짧은 계획으로 시작할 수 있습니다. 공개 API, 데이터 수명주기, 접근 권한이 바뀌면 영향받는 범위를 상세히 계획합니다. [단계별 산출물](docs/DEVELOPMENT_METHOD.md#stage-contract) · [계획 깊이 기준](docs/DEVELOPMENT_METHOD.md#choosing-planning-depth)

<a id="실행-결정과-변경은-어떻게-처리하는가"></a>
<a id="에이전트가-멈추고-묻는-경우"></a>

계획까지만 요청하면 계획에서 멈춥니다. 구현을 요청하면 필요한 입력이 갖춰진 작업부터 범위 안에서 수정하고 검증합니다. 변경이 합의한 범위·비용·데이터 처리 방식을 벗어나면 사용자에게 결정을 요청하고, 그 결정과 무관한 작업은 계속합니다. [결정 기준](docs/APPROVALS.md)

운영 배포, 운영 데이터 변경, 파괴적 작업, 비밀정보 접근은 해당 작업에 대한 명시적인 승인이 필요합니다. 운영 변경에는 에이전트가 통제할 수 없는 승인·실행 절차도 필요합니다. 최종 인수는 권한 있는 고객이 결정합니다. [보안 경계](docs/SECURITY.md#five-high-risk-boundaries)

### 문서는 무엇을 남기는가

프로젝트 개요를 열면 `project-docs/user/csv-export.md`처럼 경로가 고정된 요구사항·설계·계획 문서를 찾을 수 있습니다. 계획에는 남은 일과 순서가, 현재 작업 문서에는 다음 행동과 막힌 이유가 있습니다. 실행한 검사와 그 결과는 커밋 메시지에 남깁니다. [문서 구성](docs/DATA_MODEL.md#document-organization) · [현재 상태 기록 기준](docs/DEVELOPMENT_METHOD.md#current-state-only)

<a id="컨텍스트와-서브에이전트"></a>

여러 세션에 걸친 작업은 인계하거나 컨텍스트를 압축하기 전에 재개 위치를 갱신합니다. 여러 에이전트가 동시에 수정할 때는 각자 별도 작업 트리를 씁니다. 메인 에이전트는 맡긴 작업의 결과를 완료 기준에 대조하고, 합친 결과를 다시 검증합니다. [작업 재개](docs/DATA_MODEL.md#resumption-state) · [동시 작업](docs/COLLABORATION.md#concurrent-writers) · [서브에이전트](docs/COLLABORATION.md#subagent-delegation)

## 이렇게 요청하면 됩니다

<a id="계획-이후-기능만-말합니다"></a>

계획에 있는 기능은 이름만 말해도 됩니다. 에이전트가 관련 문서를 찾고, 후보가 여럿이면 어느 항목인지 확인합니다.

| 하고 싶은 일 | 요청 예시 |
|---|---|
| 계획한 기능 구현 | “관리자 화면에서 사용자 검색 결과를 CSV로 내보내게 해 줘. 활성 필터가 적용되는지, 내보내기 권한이 없는 사용자의 요청은 어떻게 처리되는지 확인해 줘.” |
| 오류 수정 | “활성 필터를 켜도 CSV에 비활성 사용자가 나와. 수정하고, 활성·비활성 사용자를 섞어 실제 내려받은 파일을 확인해 줘.” |
| 진행 상황 확인 | “내보내기 요구사항 중 어디까지 검증됐어? 실제로 돌린 검사, 막힌 부분, 다음 행동을 보고만 해 줘.” |
| 작업 인계받기 | “내가 내보내기 기능을 이어서 맡을 거야. 현재 작업과 그 근거가 된 결정, 먼저 실행할 검사를 알려 줘.” |

<a id="무엇을-검증했고-무엇이-완료됐는가"></a>

## 검증 결과 읽기

결과 보고에는 어느 버전에서 무엇을 바꿨고, 어떤 환경에서 확인했고, 무엇이 남았는지가 드러나야 합니다. CSV 예시에서는 다운로드가 성공해도 필터가 잘못 적용될 수 있으므로 파일 안의 행을 확인합니다.

<a id="결과-보고-예시"></a>

> **보고 예시** — CSV 내보내기, 버전 `9f3e21a`, 로컬 Node.js 20 환경. 활성 사용자 2명과 비활성 사용자 1명을 넣고 `npm test -- csv-export`를 실행한 결과, CSV에 활성 사용자 두 명의 ID만 담겼습니다. 내보내기 권한이 없는 요청은 HTTP 403으로 거부됐습니다. 브라우저 다운로드 검사가 남아 작업 상태는 `IMPLEMENTED`입니다. 다음 검사는 같은 필터로 관리자 화면에서 직접 파일을 내려받는 것입니다.

<a id="상태와-검증-종류"></a>

해당 버전에서 작업의 완료 검사가 모두 통과하면 `DONE`입니다. 실패한 검사, 일부만 확인한 검사, 실행하지 못한 검사도 보고에 표시합니다. [작업 상태](docs/WORKFLOW.md#task-states) · [검증 종류와 근거](docs/WORKFLOW.md#verification-and-completion)

오래 걸리거나 메모리를 많이 쓰는 작업은 시작 전과 실행 중에 가용 메모리를 확인합니다. 여유가 부족하면 동시 실행 수나 배치 크기를 줄입니다. 무거운 테스트는 병렬로 돌릴 여유를 확인할 때까지 하나씩 실행합니다. 테스트 전용 컨테이너나 캐시는 마지막으로 쓰는 테스트가 끝나면 필요한 증거를 보존한 뒤 정리합니다. 실패·시간 초과·취소 때도 마찬가지입니다. [메모리 점검](docs/CONTEXT_EFFICIENCY.md#monitoring-available-memory) · [테스트 실행 순서](docs/CONTEXT_EFFICIENCY.md#check-scope-and-scheduling) · [테스트 후 정리](docs/WORKFLOW.md#test-cleanup)

## 상세 문서 안내

| 찾는 내용 | 바로가기 |
|---|---|
| 기존 코드에서 시작하기 | [기존 프로젝트 조사](docs/DEVELOPMENT_METHOD.md#existing-project-intake-and-reverse-engineering) · [웹 프로젝트 예시](docs/EXAMPLE_WEB_PROJECT.md) · [작은 수정 예시](docs/EXAMPLE_WEB_PROJECT.md#small-correction-without-existing-management-documents) |
| 요구사항과 작업 문서 정리 | [업무별 폴더](docs/DATA_MODEL.md#folders-by-area-and-purpose) · [작은 작업의 문서화](docs/DATA_MODEL.md#minimum-documentation-for-a-small-change) · [외부 트래커](docs/DATA_MODEL.md#external-work-trackers) |
| 상충하는 자료와 권한 판단 | [근거 우선순위](docs/DEVELOPMENT_METHOD.md#input-precedence) · [위임된 결정](docs/APPROVALS.md#decision-requests-and-delegated-judgment) · [도구 수준 통제](docs/SECURITY.md#tool-level-supporting-controls) |
| 무엇을 다시 검증할지 판단 | [검증 근거 재사용](docs/CONTEXT_EFFICIENCY.md#reuse-and-verification) · [제품 가정 검증](docs/DEVELOPMENT_METHOD.md#testing-product-assumptions) · [통과 판정 철회](docs/WORKFLOW.md#pass-withdrawal) |
| 미결사항 추적, 보고와 전달 | [미결사항](docs/WORKFLOW.md#open-item-lifecycle) · [정기 보고](docs/WORKFLOW.md#recurring-reports) · [통합과 인계](docs/COLLABORATION.md#transfer-and-integration) · [종료 기준](docs/WORKFLOW.md#closure-preparation) |
| 모델 선택과 장기 작업 | [모델 선택](docs/CONTEXT_EFFICIENCY.md#model-selection-and-delegation) · [작업 컨텍스트](docs/CONTEXT_EFFICIENCY.md#working-context) · [선택형 훅과 사용량 보고](docs/CONTEXT_EFFICIENCY.md#context-lifecycle-tools) |

Markdown 링크와 앵커는 이 저장소에서 `node tools/check-docs.mjs`로 검사할 수 있습니다. 하네스를 도입한 프로젝트에서는 `node harness/tools/check-docs.mjs project-docs`처럼 사본의 검사기에 프로젝트 문서 경로를 넘깁니다. [문서 검사기](docs/CONTEXT_EFFICIENCY.md#document-checker)

## 라이선스

[Apache License 2.0](LICENSE)
