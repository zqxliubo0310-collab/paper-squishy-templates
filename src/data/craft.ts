import type { SiteLang } from "../lib/i18n";

/**
 * Shared craft instructions, written for this site. One source of truth so the
 * homepage, category, detail and how-to pages never drift apart again
 * (the old homepage had 4 steps and skipped the tape-covering step entirely).
 *
 * Our PDFs differ from most free squishy PDFs in one way that matters here:
 * there is no grey cut line with a white border around the art. You cut on the
 * solid outline of the drawing itself, so step 5 explains taping over the seam
 * rather than relying on a border.
 */
export type CraftStep = { name: string; text: string };

export const craftSteps: Record<SiteLang, CraftStep[]> = {
  en: [
    {
      name: "Print",
      text: "Download the file for the paper in your printer, then print at 100% / Actual size with “Fit to page” turned off. Before you cut, lay a ruler on the 50 mm bar at the bottom of the page. If that bar is short, your printer shrank the page and the front and back will not match.",
    },
    {
      name: "Color, if you're using page 2",
      text: "Page 1 is already in color. Page 2 is the same drawing as outlines, so color it while the sheet is still flat and let markers dry properly. Wet marker smears the moment tape goes over it.",
    },
    {
      name: "Cover the art with clear tape",
      text: "Lay strips of wide clear packing tape over the printed side, sticky side down, overlapping each strip a little. Smooth out bubbles with a fingertip. This is the step that makes it feel like a squishy instead of a piece of paper, and it stops the paper tearing when small hands squeeze it.",
    },
    {
      name: "Cut out the front and back",
      text: "Cut right on the solid outline of each piece. There is no extra border to leave on, so go slowly around curves and turn the paper rather than the scissors. The back is a mirror of the front, which is why the edges line up.",
    },
    {
      name: "Tape the edges, leave a gap",
      text: "Put the pieces back to back with the pictures facing out. Run tape around the edge so half the strip sits on the front and half folds onto the back, and leave an opening about two fingers wide on the straightest side you can find.",
    },
    {
      name: "Stuff it loosely, then seal",
      text: "Push in small bits of clean plastic bag, pulled-apart cotton, or tissue, a little at a time so the corners fill too. Stop while it still feels soft. Tape the gap shut, then give it a squeeze and press down any edge that lifts.",
    },
  ],
  ko: [
    {
      name: "인쇄하기",
      text: "프린터에 들어 있는 용지에 맞는 파일을 받아, 「페이지에 맞춤」을 끄고 실제 크기(100%)로 인쇄하세요. 오리기 전에 페이지 아래쪽 50 mm 눈금을 자로 재 보세요. 그 눈금이 짧으면 프린터가 페이지를 줄인 것이라 앞뒤가 맞지 않습니다.",
    },
    {
      name: "색칠하기 (2페이지를 쓸 때)",
      text: "1페이지는 컬러 도안이고, 2페이지는 같은 그림의 색칠용 윤곽선이에요. 종이가 평평할 때 색칠하고, 마커가 다 마를 때까지 기다리세요. 마르지 않은 마커는 테이프를 붙이는 순간 번집니다.",
    },
    {
      name: "그림 위에 투명 테이프 붙이기",
      text: "넓은 투명 포장 테이프를 조금씩 겹쳐 가며 인쇄면에 붙이고, 손끝으로 공기 방울을 밀어내세요. 종이 조각이 아니라 스퀴시처럼 느껴지게 하는 단계가 바로 이거예요. 아이가 꽉 쥐어도 종이가 쉽게 찢어지지 않습니다.",
    },
    {
      name: "앞면과 뒷면 오리기",
      text: "남겨 둘 여백이 따로 없으니 그림의 바깥 실선을 그대로 따라 오려 주세요. 곡선에서는 가위보다 종이를 돌리는 편이 훨씬 깔끔합니다. 뒷면은 앞면의 거울상이라 가장자리가 잘 맞아요.",
    },
    {
      name: "가장자리 붙이고 틈 남기기",
      text: "그림이 바깥으로 오게 맞춘 뒤, 테이프 폭의 절반은 앞면에, 절반은 뒷면으로 접어 붙이세요. 가장 곧은 쪽에 손가락 두 개 정도 틈을 남겨 두는 게 충전하기 편합니다.",
    },
    {
      name: "느슨하게 채우고 막기",
      text: "깨끗한 비닐 조각이나 풀어 놓은 솜, 티슈를 조금씩 넣어야 모서리까지 채워져요. 아직 말랑할 때 멈추고 틈을 막은 다음, 살살 눌러 보면서 들뜨는 가장자리를 눌러 주세요.",
    },
  ],
};

export const materials: Record<SiteLang, string[]> = {
  en: [
    "Ordinary printer paper, about 80 gsm / 20 lb. Cardstock is too stiff to squish",
    "Wide clear packing tape. Narrow desk tape works, it just takes more strips",
    "Scissors, with a grown-up nearby for younger kids",
    "Stuffing: a clean plastic grocery bag, cotton balls, or tissue",
    "Markers or colored pencils, only if you're printing the coloring page",
  ],
  ko: [
    "일반 복사용지 (두꺼운 카드지는 말랑함이 떨어져요)",
    "넓은 투명 포장 테이프. 좁은 스카치테이프도 되지만 여러 번 붙여야 해요",
    "가위 (어린아이는 보호자와 함께)",
    "충전재: 깨끗한 비닐봉투, 솜, 또는 티슈",
    "색칠용 페이지를 쓸 때만 마커나 색연필",
  ],
};

export type Faq = { q: string; a: string };

/** Practical questions a parent asks at the printer, not sales copy. */
export function homeFaqs(lang: SiteLang, howToUrl: string): Faq[] {
  if (lang === "ko") {
    return [
      {
        q: "종이 스퀴시는 어떤 종이로 만들어야 하나요?",
        a: "평소 쓰는 일반 복사용지가 제일 잘 눌립니다. 위에 붙이는 투명 테이프가 튼튼함을 맡아 주거든요. 두꺼운 카드지는 접힌 자리가 갈라지고, 다 만들어도 딱딱해서 스퀴시 느낌이 거의 안 납니다.",
      },
      {
        q: "테이프는 어떤 걸 써야 하나요?",
        a: "택배 상자에 쓰는 넓은 투명 포장 테이프가 편해요. 한 조각을 두세 줄로 덮을 수 있고 표면이 매끈해집니다. 집에 좁은 투명 테이프만 있어도 괜찮아요. 줄을 조금씩 겹쳐 붙이면 결과는 비슷하고 시간만 조금 더 듭니다.",
      },
      {
        q: "안에 뭘 넣어야 말랑해지나요?",
        a: "깨끗한 비닐봉투를 가늘게 잘라 넣은 게 가장 폭신하고, 눌렀다 놓으면 천천히 돌아옵니다. 솜을 풀어서 넣으면 좀 더 통통해지고, 티슈나 종이 조각은 가볍지만 바스락거려요. 쌀이나 구슬처럼 어린아이가 삼킬 수 있는 건 피해 주세요.",
      },
      {
        q: "천천히 돌아오는(슬로우 라이징) 느낌은 어떻게 내나요?",
        a: "충전재를 덜 넣는 게 비결입니다. 안에 공기가 드나들 자리가 남아 있어야 눌린 자국이 천천히 펴져요. 가득 채우면 단단해지고 가장자리 테이프가 벌어지기 시작하니, 아직 말랑할 때 멈추세요.",
      },
      {
        q: "A4 용지에 어떻게 인쇄하나요?",
        a: "스퀴시 도안 프린트는 A4 파일을 받아 실제 크기(100%)로 인쇄하고 「페이지에 맞춤」은 끄면 됩니다. 이 사이트 도안은 A4와 US Letter 파일이 따로 있어서, 한쪽을 다른 용지에 억지로 맞출 필요가 없습니다. 인쇄 후 페이지 아래 50 mm 눈금을 자로 확인하면 확실해요.",
      },
      {
        q: "색칠용 도안도 있나요?",
        a: "네. 무료 PDF는 전부 2페이지예요. 1페이지가 컬러 도안, 2페이지가 같은 그림의 흑백 색칠용 윤곽선입니다. 필요한 페이지만 인쇄해도 되고, 아이가 직접 색을 고르고 싶어 하면 2페이지만 뽑아 주세요.",
      },
      {
        q: "몇 살부터 만들 수 있나요?",
        a: "가위질을 도와주면 대략 6세 이상에게 잘 맞아요. 어린아이라면 보호자가 오리고 아이가 색칠과 충전, 테이프 붙이기를 맡는 식으로 나누면 됩니다. 비닐 조각과 작은 충전재는 3세 미만 아이 곁에 두지 마세요.",
      },
      {
        q: "도안은 정말 무료인가요? 교실에서 써도 되나요?",
        a: `음식 스퀴시 무료 도안 5종과 크리스마스 스퀴시 무료 도안 5종은 가입이나 이메일 없이 받을 수 있고, 집·가족·교실에서 인쇄해 쓰실 수 있어요. 스퀴시만들기무료도안을 찾는 경우에도 이 페이지에서 바로 프린트하면 됩니다. 파일 자체를 재판매하거나 다른 곳에 그대로 올리지만 말아 주세요. 만드는 순서는 튜토리얼에 정리해 두었습니다: ${howToUrl}`,
      },
    ];
  }
  return [
    {
      q: "What paper works best for a paper squishy?",
      a: "The ordinary printer paper you already have. The clear tape on top is what makes it strong, so the paper itself needs to stay bendy. Cardstock cracks along the folds and the finished piece barely gives when you squeeze it.",
    },
    {
      q: "What tape should I use?",
      a: "Wide clear packing tape, the kind you'd seal a parcel with, covers a piece in two or three strips and leaves a smooth surface. Narrow desk tape is fine too. Overlap the strips slightly and you'll get much the same result, just a few minutes slower.",
    },
    {
      q: "What should I stuff it with?",
      a: "A clean plastic grocery bag cut into thin strips feels softest and springs back slowly. Pulled-apart cotton balls make a plumper squishy, and tissue or paper scraps are light but crinkly. Skip rice, beads, or anything a young child could swallow if a seam opened.",
    },
    {
      q: "How do I get that slow-rising feel?",
      a: "Put in less stuffing than you think you need. Air needs room to move in and out for the dent to fill back in slowly. Pack it full and it turns firm, and the taped edges start to pull apart, so stop while it still feels soft in your hand.",
    },
    {
      q: "How do I print these on A4 paper?",
      a: "Download the A4 file, print at 100% / Actual size, and turn off “Fit to page”. Every template here has separate A4 and US Letter files, so you never have to shrink one to fit the other. Check the 50 mm bar at the bottom of the page with a ruler if you want to be sure.",
    },
    {
      q: "Is there a black and white version to color in?",
      a: "Yes. Each free PDF has two pages: the color version first, then the same drawing as outlines only. Print just the page you want, or print page 2 when a child would rather pick their own colors.",
    },
    {
      q: "What age is this craft for?",
      a: "About 6 and up, with help on the scissors. For younger kids, an adult can cut while they handle the coloring, stuffing, and taping. Keep plastic strips and small stuffing pieces away from children under 3.",
    },
    {
      q: "Are the templates really free, and can I use them in a classroom?",
      a: `The five food templates and the five Christmas templates are free with no sign-up and no email, and you're welcome to print them at home or for a class. Please don't resell the files or re-upload them elsewhere. The full steps live on the how-to page: ${howToUrl}`,
    },
  ];
}
