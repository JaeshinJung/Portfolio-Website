export const koreanContent = {
  siteContent: {
    home: {
      en: {
        heroTitle: "Jaeshin Jung",
        heroSubtitle: "Computer Science at Texas A&M University · Game Design & Development minor · Class of 2027",
        aboutMeText: "I build backend services and games. At Hanwha Life, I used WebSockets to deliver live updates for a family gift tracker. At ENDEAVR Institute, I wrote independent tests that caught bugs in AI-generated code. Outside of work, I’ve built a C++ arcade shooter and a Unity horror game where small changes in a familiar room are clues to finding the exit."
      },
      ko: {
        heroTitle: "Jaeshin Jung",
        heroSubtitle: "Texas A&M University 컴퓨터과학 전공 · 게임 디자인 및 개발 부전공 · 2027년 졸업 예정",
        aboutMeText: "백엔드 서비스와 게임을 만듭니다. 한화생명에서는 WebSockets를 활용해 가족 증여 추적 서비스에 실시간 업데이트를 구현했습니다. ENDEAVR Institute에서는 독립 테스트를 작성해 AI가 생성한 코드의 버그를 찾아냈습니다. 업무 외에는 C++ 아케이드 슈팅 게임과, 익숙한 방의 작은 변화가 출구를 찾는 단서가 되는 Unity 호러 게임을 만들었습니다."
      }
    }
  },

  projects: {
    "2y0JkdfqLKFqOVEhbSig": {
      en: {
        title: "Console Shooting",
        description: "A 2D arcade shooter built with the C++ standard library. Bullets and particles share the console screen, so the game has to track collisions and draw effects within the same loop.",
        role: "I wrote the physics and collision code, built a pool of reusable projectiles and drew particles directly to the console buffer.",
        learned: [
          "Reusing inactive bullets avoids allocating a new object every time the player fires."
        ],
        privateMessage: "Due to security regulations, the code is kept confidential."
      },
      ko: {
        title: "Console Shooting",
        description: "C++ 표준 라이브러리로 만든 2D 아케이드 슈팅 게임입니다. 총알과 파티클이 같은 콘솔 화면을 공유하기 때문에, 하나의 루프 안에서 충돌을 추적하고 효과를 그려야 합니다.",
        role: "물리 및 충돌 코드를 작성하고, 재사용 가능한 발사체 풀을 구축했으며, 파티클을 콘솔 버퍼에 직접 그렸습니다.",
        learned: [
          "비활성 총알을 재사용하면 플레이어가 발사할 때마다 새 객체를 할당하지 않아도 됩니다."
        ],
        privateMessage: "보안 규정에 따라 코드는 비공개로 유지됩니다."
      }
    },
    "6eq7hpQWjfLOQnANblB2": {
      en: {
        title: "Eraser Escape",
        description: "In this puzzle platformer, touching an object makes it disappear. Players have to plan which objects they can afford to erase on the way to the goal.",
        role: "Our team programmed the contact mechanic and designed levels that ask players to use it in different ways. We refactored the interaction code as we added puzzles.",
        learned: [
          "Changing the layout of a level can make the same rule much harder to master."
        ],
        privateMessage: "Due to security regulations, the code is kept confidential."
      },
      ko: {
        title: "Eraser Escape",
        description: "이 퍼즐 플랫포머에서는 오브젝트에 닿으면 그 오브젝트가 사라집니다. 플레이어는 목표 지점까지 가는 동안 어떤 오브젝트를 지워도 되는지 계획해야 합니다.",
        role: "팀원들과 함께 접촉 메커닉을 프로그래밍하고, 이를 다양한 방식으로 활용하도록 요구하는 레벨을 디자인했습니다. 퍼즐을 추가하면서 상호작용 코드를 리팩터링했습니다.",
        learned: [
          "레벨의 배치를 바꾸는 것만으로도 같은 규칙을 익히기가 훨씬 어려워질 수 있습니다."
        ],
        privateMessage: "보안 규정에 따라 코드는 비공개로 유지됩니다."
      }
    },
    "86tA7m80cWTJ0kFjioy5": {
      en: {
        title: "Dungeon Maze",
        description: "My first solo game. Enemies patrol a 3D maze and switch to chasing the player using pathfinding.",
        role: "I designed the maze, modeled the assets in Maya and set up rigs and colliders in Unity. I used a finite state machine to switch enemies between patrol and pursuit.",
        learned: [
          "Separating the decision to chase from the route an enemy follows made the behavior easier to reason about."
        ],
        privateMessage: "Due to security regulations, the code is kept confidential."
      },
      ko: {
        title: "Dungeon Maze",
        description: "처음으로 혼자 만든 게임입니다. 적들이 3D 미로를 순찰하다가 경로 탐색을 이용해 플레이어 추격으로 전환합니다.",
        role: "미로를 설계하고, Maya로 에셋을 모델링했으며, Unity에서 리그와 콜라이더를 설정했습니다. 유한 상태 기계를 사용해 적이 순찰과 추격 상태를 오가도록 했습니다.",
        learned: [
          "추격 여부를 결정하는 로직과 적이 따라가는 경로를 분리하자 동작을 이해하기가 더 쉬워졌습니다."
        ],
        privateMessage: "보안 규정에 따라 코드는 비공개로 유지됩니다."
      }
    },
    "9RhW01tkfsbhOF5ZVuF8": {
      en: {
        title: "IEEE Tech Website",
        description: "Officers at Texas A&M’s IEEE Tech chapter used to need a code change to update a payment link. Our team built a member portal where officers can edit links and introductory text from a dashboard, while members sign in with Google and manage their profiles.",
        role: "Our team moved hardcoded content into WebsiteConfig and used role-based access control to limit who can edit it. Our RSpec suite reached 100% coverage for authorization and core data processing.",
        learned: [
          "Separating editable content from view code lets officers make routine changes without a deployment."
        ],
        privateMessage: "Due to security regulations, the code is kept confidential."
      },
      ko: {
        title: "IEEE Tech 웹사이트",
        description: "Texas A&M IEEE Tech 지부의 임원진은 결제 링크 하나를 바꾸려 해도 코드를 수정해야 했습니다. 저희 팀은 임원진이 대시보드에서 링크와 소개 문구를 편집하고, 회원은 Google로 로그인해 자신의 프로필을 관리할 수 있는 회원 포털을 만들었습니다.",
        role: "팀원들과 함께 하드코딩된 콘텐츠를 WebsiteConfig로 옮기고, 역할 기반 접근 제어로 편집 권한을 제한했습니다. RSpec 테스트 스위트는 권한 부여와 핵심 데이터 처리에서 100% 커버리지를 달성했습니다.",
        learned: [
          "편집 가능한 콘텐츠를 뷰 코드와 분리하면 임원진이 배포 없이도 일상적인 변경을 할 수 있습니다."
        ],
        privateMessage: "보안 규정에 따라 코드는 비공개로 유지됩니다."
      }
    },
    "KljtDvuMTNRLWgw4gt0P": {
      en: {
        title: "Defusion Confusion",
        description: "Our team built this physics puzzle game in 48 hours. We developed the puzzles, menus and ending in parallel.",
        role: "I programmed the physics puzzles and the game flow from the title screen through the ending. I also integrated the UI components my teammates built.",
        learned: [
          "Defining game states early made it easier to connect menus and puzzles under a tight deadline."
        ],
        privateMessage: "Due to security regulations, the code is kept confidential."
      },
      ko: {
        title: "Defusion Confusion",
        description: "저희 팀이 48시간 만에 만든 물리 퍼즐 게임입니다. 퍼즐, 메뉴, 엔딩을 동시에 개발했습니다.",
        role: "물리 퍼즐과 타이틀 화면부터 엔딩까지의 게임 흐름을 프로그래밍했습니다. 팀원들이 만든 UI 컴포넌트도 통합했습니다.",
        learned: [
          "게임 상태를 초기에 정의해 두니 촉박한 마감 속에서도 메뉴와 퍼즐을 연결하기가 쉬워졌습니다."
        ],
        privateMessage: "보안 규정에 따라 코드는 비공개로 유지됩니다."
      }
    },
    "d8rvWrvYBxmJCjqY24R0": {
      en: {
        title: "Jackson's Boba Beat",
        description: "A point-of-sale system for a boba shop. Customers choose sweetness, ice and toppings. The system calculates the price, updates inventory and generates end-of-day sales reports.",
        role: "I worked on pricing and inventory updates for customized drinks and used role-based permissions to control access to management tools. Our team also added translation, high contrast and text enlargement.",
        learned: [
          "Modeling each drink option as data let the pricing and inventory logic use the same order details."
        ],
        privateMessage: "Due to security regulations, the code is kept confidential."
      },
      ko: {
        title: "Jackson's Boba Beat",
        description: "버블티 매장을 위한 POS 시스템입니다. 고객이 당도, 얼음, 토핑을 선택하면 시스템이 가격을 계산하고 재고를 갱신하며 일일 매출 보고서를 생성합니다.",
        role: "커스터마이즈 음료의 가격 계산과 재고 갱신을 담당했고, 역할 기반 권한으로 관리 도구 접근을 제어했습니다. 팀원들과 함께 번역, 고대비, 글자 확대 기능도 추가했습니다.",
        learned: [
          "음료 옵션 하나하나를 데이터로 모델링하자 가격 계산과 재고 로직이 같은 주문 정보를 사용할 수 있었습니다."
        ],
        privateMessage: "보안 규정에 따라 코드는 비공개로 유지됩니다."
      }
    },
    "dJqucC6zOQ8EreYyjz5p": {
      en: {
        title: "Horror School",
        description: "Players revisit the same school and look for changes that reveal a way out. A game manager varies the anomalies between runs.",
        role: "I used Unity Animator to turn familiar objects into visual clues. Our team built the system that controls when anomalies appear.",
        learned: [
          "Changing how a familiar object moves can make a room feel unsettling without adding new assets."
        ],
        privateMessage: "Due to security regulations, the code is kept confidential."
      },
      ko: {
        title: "Horror School",
        description: "플레이어는 같은 학교를 반복해서 돌아다니며 탈출구를 알려 주는 변화를 찾습니다. 게임 매니저가 회차마다 이상 현상을 다르게 배치합니다.",
        role: "Unity Animator를 사용해 익숙한 물체를 시각적 단서로 바꿨습니다. 팀원들과 함께 이상 현상이 나타나는 시점을 제어하는 시스템을 만들었습니다.",
        learned: [
          "익숙한 물체의 움직임만 바꿔도 새 에셋을 추가하지 않고 방을 불안하게 느껴지도록 만들 수 있습니다."
        ],
        privateMessage: "보안 규정에 따라 코드는 비공개로 유지됩니다."
      }
    }
  },

  experiences: {
    "N5XsxkmBcUgzKAruBTs0": {
      en: {
        company: "ENDEAVR Institute",
        role: "Software Engineer Intern",
        location: "College Station, TX · Hybrid and remote",
        dateRange: "Jun – Jul 2026, Aug – Dec 2026",
        achievements: [
          "Built a benchmark for coding agents on NVIDIA DGX Spark. Independent tests caught two patches that passed their own tests but still mishandled duplicate keys.",
          "Added resource-aware scheduling to a GPU job dashboard, fixed retry logic and verified that queued jobs survived service restarts.",
          "Wrote Python checks for camera metadata, image dimensions and calibration inputs before processing autonomous driving data.",
          "Bypassed a compiler issue in the labeling pipeline and stabilized inference at about 1.7 seconds per frame. An automated recovery script kept the pipeline running unattended for over 16 hours.",
          "Used a union-find algorithm to merge nearby bounding boxes when objects overlapped."
        ]
      },
      ko: {
        company: "ENDEAVR Institute",
        role: "소프트웨어 엔지니어 인턴",
        location: "텍사스주 칼리지스테이션 · 하이브리드 및 원격",
        dateRange: "2026년 6월 – 7월, 2026년 8월 – 12월",
        achievements: [
          "NVIDIA DGX Spark에서 코딩 에이전트용 벤치마크를 구축했습니다. 독립 테스트를 통해 자체 테스트는 통과했지만 중복 키를 여전히 잘못 처리하던 패치 두 건을 찾아냈습니다.",
          "GPU 작업 대시보드에 리소스 인식 스케줄링을 추가하고, 재시도 로직을 수정했으며, 대기 중인 작업이 서비스 재시작 후에도 유지되는지 검증했습니다.",
          "자율주행 데이터를 처리하기 전에 카메라 메타데이터, 이미지 크기, 캘리브레이션 입력을 검사하는 Python 검증 코드를 작성했습니다.",
          "라벨링 파이프라인의 컴파일러 문제를 우회하고 추론 속도를 프레임당 약 1.7초로 안정화했습니다. 자동 복구 스크립트 덕분에 파이프라인이 16시간 넘게 무인으로 실행되었습니다.",
          "객체가 겹칠 때 인접한 바운딩 박스를 병합하기 위해 union-find 알고리즘을 사용했습니다."
        ]
      }
    },
    "XC4y3cgOpijSISQnMKtx": {
      en: {
        company: "Hanwha Life Insurance",
        role: "Software Engineering Intern, WP Team",
        location: "Seoul, South Korea",
        dateRange: "Jun – Aug 2026",
        achievements: [
          "Built a prototype for tracking family gifts and tax allowances in the Plus Pi app with Spring Boot, PostgreSQL and Redis.",
          "Replaced repeated sums over the full transaction ledger with precomputed gift totals in a three-stage rollout.",
          "Fixed a race condition that let older polling responses overwrite newer data. Switched live updates to WebSockets and verified reconnection after a cold start.",
          "Introduced Flyway to version database schema changes and reviewed code with the team each week."
        ]
      },
      ko: {
        company: "한화생명",
        role: "소프트웨어 엔지니어링 인턴, WP팀",
        location: "대한민국 서울",
        dateRange: "2026년 6월 – 8월",
        achievements: [
          "Spring Boot, PostgreSQL, Redis를 사용해 Plus Pi 앱에서 가족 간 증여와 세금 공제 한도를 추적하는 프로토타입을 구축했습니다.",
          "전체 거래 원장을 반복적으로 합산하던 방식을 3단계 롤아웃을 거쳐 미리 계산된 증여 합계로 대체했습니다.",
          "이전 폴링 응답이 최신 데이터를 덮어쓰던 경쟁 상태를 수정했습니다. 실시간 업데이트를 WebSockets로 전환하고 콜드 스타트 이후 재연결을 검증했습니다.",
          "Flyway를 도입해 데이터베이스 스키마 변경을 버전 관리했고, 매주 팀과 함께 코드 리뷰를 진행했습니다."
        ]
      }
    },
    "VK83Xauhzc2EUgZ09M3P": {
      en: {
        company: "Handshake AI",
        role: "AI Prompt Engineer / AI Trainer",
        location: "Remote",
        dateRange: "Feb 2026 – Present",
        achievements: [
          "Outlined objects in images and wrote descriptions to train vision-language models.",
          "Reviewed model answers about object positions and spatial relationships, then explained where the reasoning went wrong.",
          "Tested image edits against the original instructions and checked generated scenes for physical and geographic inconsistencies."
        ]
      },
      ko: {
        company: "Handshake AI",
        role: "AI 프롬프트 엔지니어 / AI 트레이너",
        location: "원격",
        dateRange: "2026년 2월 – 현재",
        achievements: [
          "비전-언어 모델 학습을 위해 이미지 속 객체의 윤곽을 표시하고 설명을 작성했습니다.",
          "객체의 위치와 공간 관계에 대한 모델의 답변을 검토하고, 추론이 어디에서 잘못되었는지 설명했습니다.",
          "이미지 편집 결과를 원래 지시 사항과 대조해 테스트하고, 생성된 장면에 물리적·지리적 불일치가 있는지 확인했습니다."
        ]
      }
    },
    "EfQoFv6WVWUHRmfwMrPI": {
      en: {
        company: "National Society of Collegiate Scholars (NSCS), Texas A&M",
        role: "Professional Development Chair",
        location: "College Station, TX",
        dateRange: "Jan – May 2026",
        achievements: [
          "Led résumé reviews and interview workshops for students applying to internships and full-time roles.",
          "Organized networking events where chapter members met alumni and industry professionals."
        ]
      },
      ko: {
        company: "National Society of Collegiate Scholars (NSCS), Texas A&M",
        role: "커리어 개발 담당 위원장",
        location: "텍사스주 칼리지스테이션",
        dateRange: "2026년 1월 – 5월",
        achievements: [
          "인턴십 및 정규직에 지원하는 학생들을 위해 이력서 첨삭과 면접 워크숍을 이끌었습니다.",
          "지부 회원들이 동문 및 업계 전문가를 만날 수 있는 네트워킹 행사를 기획했습니다."
        ]
      }
    },
    "Nupys6w5OGyHCr4XTcBC": {
      en: {
        company: "Republic of Korea Army",
        role: "Squad Leader (Section Chief)",
        location: "South Korea",
        dateRange: "Jul 2023 – Jan 2025",
        achievements: [
          "Led a five-person artillery squad during training exercises and field operations.",
          "Verified targeting data and coordinated commands for a K105A1 howitzer crew."
        ]
      },
      ko: {
        company: "대한민국 육군",
        role: "분대장 (포반장)",
        location: "대한민국",
        dateRange: "2023년 7월 – 2025년 1월",
        achievements: [
          "훈련과 야외 작전에서 5명으로 구성된 포병 분대를 지휘했습니다.",
          "K105A1 곡사포 포반의 사격 제원을 검증하고 사격 지휘를 조율했습니다."
        ]
      }
    }
  },

  skills: {
    "ulZ1PxrORhyXrHhWYmeh": {
      en: {
        category: "Languages",
        items: "C++ | Built a console game engine with collision detection and projectile pooling, plus a multithreaded task scheduler in C++17.\nC# | Programmed game states, physics puzzles and enemy behavior in Unity.\nPython | Used NumPy for image processing and wrote checks for camera calibration data and model-generated patches.\nJava & SQL | Built Spring Boot services and redesigned PostgreSQL queries for live gift tracking.\nRuby, JavaScript & TypeScript | Built web interfaces with Rails, Stimulus and React and connected them to backend APIs."
      },
      ko: {
        category: "프로그래밍 언어",
        items: "C++ | 충돌 감지와 발사체 풀링을 갖춘 콘솔 게임 엔진과 C++17 기반 멀티스레드 작업 스케줄러를 구축했습니다.\nC# | Unity에서 게임 상태, 물리 퍼즐, 적 행동을 프로그래밍했습니다.\nPython | NumPy로 이미지 처리를 하고, 카메라 캘리브레이션 데이터와 모델이 생성한 패치를 검증하는 코드를 작성했습니다.\nJava & SQL | Spring Boot 서비스를 구축하고 실시간 증여 추적을 위해 PostgreSQL 쿼리를 재설계했습니다.\nRuby, JavaScript & TypeScript | Rails, Stimulus, React로 웹 인터페이스를 만들고 백엔드 API와 연동했습니다."
      }
    },
    "UN2TOOBAOY8NhWVQDilL": {
      en: {
        category: "Software Engineering & Systems",
        items: "Backend services | Used Spring Boot, Redis and PostgreSQL to track transactions and WebSockets to deliver live updates.\nConcurrency | Coordinated C++ worker threads with mutexes and condition variables. Fixed out-of-order responses in a polling client.\nTesting | Used RSpec to test authorization rules and independent regression tests to verify AI-generated code changes.\nLinux & deployment | Automated jobs with Bash and Python, managed schema changes with Flyway and published results through CI/CD."
      },
      ko: {
        category: "소프트웨어 엔지니어링 및 시스템",
        items: "Backend services | Spring Boot, Redis, PostgreSQL로 거래를 추적하고 WebSockets로 실시간 업데이트를 제공했습니다.\nConcurrency | 뮤텍스와 조건 변수로 C++ 워커 스레드를 조율했습니다. 폴링 클라이언트에서 응답 순서가 뒤바뀌는 문제를 수정했습니다.\nTesting | RSpec으로 권한 규칙을 테스트하고, 독립 회귀 테스트로 AI가 생성한 코드 변경을 검증했습니다.\nLinux & deployment | Bash와 Python으로 작업을 자동화하고, Flyway로 스키마 변경을 관리했으며, CI/CD를 통해 결과를 배포했습니다."
      }
    },
    "5Rh9jTWBMODfKrnEY6Dj": {
      en: {
        category: "Design & Interactive Media",
        items: "Unity | Used physics, animation and pathfinding to turn changes in the environment into gameplay cues.\nMaya | Modeled assets for Dungeon Maze, imported them into Unity and set up character rigs and colliders.\nAccessible interfaces | Worked on high-contrast and enlarged-text options for a multilingual ordering system."
      },
      ko: {
        category: "디자인 및 인터랙티브 미디어",
        items: "Unity | 물리, 애니메이션, 경로 탐색을 활용해 환경의 변화를 게임플레이 단서로 만들었습니다.\nMaya | Dungeon Maze용 에셋을 모델링해 Unity로 가져오고, 캐릭터 리그와 콜라이더를 설정했습니다.\nAccessible interfaces | 다국어 주문 시스템의 고대비 및 글자 확대 옵션을 작업했습니다."
      }
    },
    "CFTkbJoYSFUcXLieX9KD": {
      en: {
        category: "Applied AI & Data Pipelines",
        items: "Coding agent evaluation | Compared Qwen and Claude Sonnet on the same code revisions using independent tests, runtime and token counts.\nComputer vision | Checked camera metadata and calibration inputs, merged overlapping detections and automated labeling jobs.\nModel feedback | Annotated images and reviewed model explanations of spatial relationships.\nGoogle AI Professional Certificate | Completed eight courses in December 2026, including data analysis, app development and deployment."
      },
      ko: {
        category: "응용 AI 및 데이터 파이프라인",
        items: "Coding agent evaluation | 독립 테스트, 실행 시간, 토큰 수를 기준으로 같은 코드 수정 작업에서 Qwen과 Claude Sonnet을 비교했습니다.\nComputer vision | 카메라 메타데이터와 캘리브레이션 입력을 검사하고, 겹치는 탐지 결과를 병합했으며, 라벨링 작업을 자동화했습니다.\nModel feedback | 이미지에 주석을 달고 공간 관계에 대한 모델의 설명을 검토했습니다.\nGoogle AI Professional Certificate | 2026년 12월, 데이터 분석, 앱 개발 및 배포를 포함한 8개 과정을 수료했습니다."
      }
    }
  }
};
