import { Exam } from '../types';

export const MOCK_EXAMS: Exam[] = [
  {
    id: 'exam-nhiet-12',
    title: 'Đề Đánh Giá Thường Xuyên Số 1: Vật Lí Nhiệt',
    grade: '12',
    subject: 'Vật Lí',
    topic: 'Vật Lí Nhiệt & Thang Nhiệt Độ',
    description: 'Kiểm tra kiến thức về cấu trúc chất, nhiệt độ, thang Kelvin/Celsius, nội năng, nhiệt lượng, nhiệt dung riêng và nhiệt chuyển thể.',
    durationMinutes: 15,
    questions: [
      // --- TRÒ 1: TRẮC NGHIỆM 4 LỰA CHỌN ---
      {
        id: 'q1-1',
        type: 'multiple_choice',
        gameIndex: 1,
        topic: 'Vật lí nhiệt',
        question: 'Trong hệ SI, đơn vị đo của nhiệt độ tuyệt đối là gì?',
        options: [
          'Độ Celsius (°C)',
          'Kelvin (K)',
          'Độ Fahrenheit (°F)',
          'Joule (J)'
        ],
        correctOptionIndex: 1,
        explanation: 'Trong hệ đơn vị quốc tế SI, nhiệt độ nhiệt động học (nhiệt độ tuyệt đối) được đo bằng đơn vị Kelvin, kí hiệu là K. Mối liên hệ: T(K) = t(°C) + 273,15.',
        points: 0.5,
      },
      {
        id: 'q1-2',
        type: 'multiple_choice',
        gameIndex: 1,
        topic: 'Vật lí nhiệt',
        question: 'Công thức tính nhiệt lượng cần cung cấp để làm nóng chảy hoàn toàn một khối lượng m chất rắn ở nhiệt độ nóng chảy là:',
        formula: 'Q = \\lambda \\cdot m',
        options: [
          'Q = m.c.Δt',
          'Q = L.m',
          'Q = λ.m',
          'Q = q.m'
        ],
        correctOptionIndex: 2,
        explanation: 'Nhiệt lượng cần cung cấp để làm nóng chảy hoàn toàn một vật có khối lượng m ở nhiệt độ nóng chảy là Q = λ.m (trong đó λ là nhiệt nóng chảy riêng của chất, tính bằng J/kg).',
        points: 0.5,
      },
      {
        id: 'q1-3',
        type: 'multiple_choice',
        gameIndex: 1,
        topic: 'Vật lí nhiệt',
        question: 'Nội năng của một vật phụ thuộc vào các yếu tố nào sau đây?',
        options: [
          'Chỉ phụ thuộc vào thể tích của vật',
          'Nhiệt độ và thể tích của vật',
          'Vận tốc chuyển động có hướng của toàn bộ vật',
          'Vị trí của vật so với mặt đất'
        ],
        correctOptionIndex: 1,
        explanation: 'Nội năng của một vật là tổng động năng của các phân tử cấu tạo nên vật (phụ thuộc vào nhiệt độ T) và thế năng tương tác giữa các phân tử (phụ thuộc vào thể tích V). Do đó nội năng U = f(T, V).',
        points: 0.5,
      },

      // --- TRÒ 2: TRẮC NGHIỆM ĐÚNG / SAI (4 Ý a, b, c, d) ---
      {
        id: 'q2-1',
        type: 'true_false',
        gameIndex: 2,
        topic: 'Vật lí nhiệt',
        context: 'Người ta cung cấp nhiệt lượng 1,5 J cho chất khí trong một xilanh đặt nằm ngang. Chất khí nở ra, đẩy pít-tông đi một đoạn và thực hiện một công là 1,2 J. Bỏ qua ma sát giữa pít-tông và xilanh. Xét tính đúng/sai của các phát biểu sau theo định luật I Nhiệt động lực học (ΔU = A + Q):',
        formula: '\\Delta U = A + Q',
        items: [
          {
            id: 'q2-1-a',
            key: 'a',
            statement: 'Chất khí nhận nhiệt lượng nên Q = +1,5 J.',
            isCorrect: true,
            explanation: 'Theo quy ước dấu: Khí nhận nhiệt lượng thì Q > 0, do đó Q = +1,5 J là ĐÚNG.',
          },
          {
            id: 'q2-1-b',
            key: 'b',
            statement: 'Chất khí thực hiện công lên pít-tông nên A = +1,2 J.',
            isCorrect: false,
            explanation: 'Theo quy ước dấu: Hệ thực hiện công thì A < 0, do đó A = -1,2 J. Nhận định A = +1,2 J là SAI.',
          },
          {
            id: 'q2-1-c',
            key: 'c',
            statement: 'Độ biến thiên nội năng của khối khí trong xilanh là ΔU = +0,3 J.',
            isCorrect: true,
            explanation: 'Áp dụng ΔU = A + Q = (-1,2) + 1,5 = +0,3 J. Nhận định này là ĐÚNG.',
          },
          {
            id: 'q2-1-d',
            key: 'd',
            statement: 'Nội năng của khối khí giảm đi 0,3 J sau quá trình này.',
            isCorrect: false,
            explanation: 'Vì ΔU = +0,3 J > 0 nên nội năng của khối khí tăng thêm 0,3 J, không phải giảm. Nhận định này SAI.',
          },
        ],
        points: 1.0,
      },

      // --- TRÒ 3: KÉO THẢ NỘI DUNG (GHÉP CẶP / PHÂN LOẠI) ---
      {
        id: 'q3-1',
        type: 'drag_drop',
        gameIndex: 3,
        topic: 'Vật lí nhiệt',
        instruction: 'Hãy kéo các "Đại lượng vật lí nhiệt" ở cột bên trái ghép đúng với "Công thức hoặc Đơn vị chuẩn tương ứng" ở cột bên phải:',
        pairs: [
          {
            id: 'p1',
            leftItem: 'Nhiệt lượng trao đổi làm thay đổi nhiệt độ',
            rightItem: 'Q = m · c · Δt (J)',
          },
          {
            id: 'p2',
            leftItem: 'Nhiệt nóng chảy riêng (λ)',
            rightItem: 'Đơn vị: J/kg (Q = λ · m)',
          },
          {
            id: 'p3',
            leftItem: 'Nhiệt dung riêng của chất (c)',
            rightItem: 'Đơn vị: J/(kg·K) hoặc J/(kg·°C)',
          },
          {
            id: 'p4',
            leftItem: 'Nhiệt hoá hơi riêng (L)',
            rightItem: 'Q = L · m (J)',
          },
        ],
        points: 1.0,
      },

      // --- TRÒ 4: ĐIỀN KHUYẾT (TÍNH TOÁN / TỪ KHÓA) ---
      {
        id: 'q4-1',
        type: 'fill_blank',
        gameIndex: 4,
        topic: 'Vật lí nhiệt',
        question: 'Dùng một bếp điện đun sôi 2 kg nước từ 20 °C đến 100 °C. Cho biết nhiệt dung riêng của nước là c = 4200 J/(kg·K). Bỏ qua sự hao phí nhiệt ra môi trường xung quanh. Hãy tính nhiệt lượng cần cung cấp cho khối nước trên theo đơn vị kilojoule (kJ).',
        formula: 'Q = m \\cdot c \\cdot \\Delta t',
        blankPrompt: 'Nhập giá trị số nhiệt lượng Q (kJ):',
        prefix: 'Q = ',
        suffix: ' kJ',
        acceptedAnswers: ['672', '672.0', '672,0'],
        unit: 'kJ',
        isNumeric: true,
        numericTolerance: 0.5,
        explanation: 'Ta có công thức: Q = m.c.Δt = 2 · 4200 · (100 - 20) = 2 · 4200 · 80 = 672 000 J = 672 kJ.',
        points: 1.0,
      },
      {
        id: 'q4-2',
        type: 'fill_blank',
        gameIndex: 4,
        topic: 'Vật lí nhiệt',
        question: 'Ở áp suất tiêu chuẩn 1 atm, điểm đóng băng của nước nguyên chất trên thang đo nhiệt độ Kelvin tương ứng với giá trị là bao nhiêu K? (làm tròn số nguyên)',
        blankPrompt: 'Nhập nhiệt độ T (K):',
        prefix: 'T = ',
        suffix: ' K',
        acceptedAnswers: ['273', '273.15', '273,15'],
        unit: 'K',
        isNumeric: true,
        numericTolerance: 0.2,
        explanation: 'Điểm đóng băng của nước ở 0 °C tương ứng với T = 0 + 273,15 K ≈ 273 K trên thang Kelvin.',
        points: 0.5,
      },
    ],
  },
  {
    id: 'exam-khi-ly-tuong-12',
    title: 'Đề Đánh Giá Thường Xuyên Số 2: Khí Lí Tưởng',
    grade: '12',
    subject: 'Vật Lí',
    topic: 'Khí Lí Tưởng & Định Luật Khí',
    description: 'Đánh giá các quá trình biến đổi trạng thái chất khí: Đẳng nhiệt (Boyle), Đẳng tích (Charles), Đẳng áp và Phương trình trạng thái khí lí tưởng.',
    durationMinutes: 15,
    questions: [
      // --- TRÒ 1 ---
      {
        id: 'gk-q1-1',
        type: 'multiple_choice',
        gameIndex: 1,
        topic: 'Khí lí tưởng',
        question: 'Trong quá trình biến đổi đẳng nhiệt của một khối lượng khí xác định, áp suất p và thể tích V có mối quan hệ như thế nào?',
        options: [
          'Tỉ lệ thuận với nhau: p / V = hằng số',
          'Tỉ lệ nghịch với nhau: p · V = hằng số',
          'Tổng của chúng không đổi: p + V = hằng số',
          'Áp suất không phụ thuộc vào thể tích'
        ],
        correctOptionIndex: 1,
        explanation: 'Theo định luật Boyle: Khi nhiệt độ của một khối lượng khí xác định không đổi, áp suất tỉ lệ nghịch với thể tích (p · V = hằng số).',
        points: 0.5,
      },
      {
        id: 'gk-q1-2',
        type: 'multiple_choice',
        gameIndex: 1,
        topic: 'Khí lí tưởng',
        question: 'Đường đẳng nhiệt trong hệ tọa độ (p, V) có dạng là đường gì?',
        options: [
          'Đường thẳng đi qua gốc tọa độ',
          'Đường parabol',
          'Đường hypebol',
          'Đường thẳng song song với trục hoành'
        ],
        correctOptionIndex: 2,
        explanation: 'Trong hệ tọa độ (p, V), vì p = hằng số / V nên đồ thị biểu diễn quá trình đẳng nhiệt là một nhánh của đường hypebol.',
        points: 0.5,
      },
      {
        id: 'gk-q1-3',
        type: 'multiple_choice',
        gameIndex: 1,
        topic: 'Khí lí tưởng',
        question: 'Phương trình trạng thái của khí lí tưởng (phương trình Clapeyron - Mendeleev) cho n mol khí là:',
        formula: 'p \\cdot V = n \\cdot R \\cdot T',
        options: [
          'p · V = n · R · T',
          'p / T = n · R · V',
          'p · T = n · R · V',
          'V / p = n · R · T'
        ],
        correctOptionIndex: 0,
        explanation: 'Phương trình trạng thái của khối lượng khí xác định: pV = nRT = (m/M)RT (trong đó R = 8,31 J/(mol·K) là hằng số khí lí tưởng).',
        points: 0.5,
      },

      // --- TRÒ 2 ---
      {
        id: 'gk-q2-1',
        type: 'true_false',
        gameIndex: 2,
        topic: 'Khí lí tưởng',
        context: 'Một bình kín dung tích 10 lít chứa 2 mol khí lí tưởng ở nhiệt độ ban đầu 27 °C. Người ta đun nóng đẳng tích khối khí này lên đến 127 °C. Xét tính đúng/sai của các nhận định sau:',
        formula: 'T(K) = t(^\\circ C) + 273',
        items: [
          {
            id: 'gk-q2-1-a',
            key: 'a',
            statement: 'Nhiệt độ tuyệt đối ban đầu của khối khí là T₁ = 300 K.',
            isCorrect: true,
            explanation: 'T₁ = 27 + 273 = 300 K (ĐÚNG).',
          },
          {
            id: 'gk-q2-1-b',
            key: 'b',
            statement: 'Vì là quá trình đẳng tích nên thể tích V₁ = V₂ = 10 lít không đổi.',
            isCorrect: true,
            explanation: 'Bình kín dung tích không đổi nên đây là quá trình đẳng tích (ĐÚNG).',
          },
          {
            id: 'gk-q2-1-c',
            key: 'c',
            statement: 'Tỉ số áp suất sau và trước khi nung nóng là p₂ / p₁ = 127 / 27.',
            isCorrect: false,
            explanation: 'Theo định luật Charles, p₂ / p₁ = T₂ / T₁ = (127 + 273) / (27 + 273) = 400 / 300 = 4/3, không phải tỉ số theo độ C (SAI).',
          },
          {
            id: 'gk-q2-1-d',
            key: 'd',
            statement: 'Áp suất khí trong bình sau khi nung nóng tăng thêm 33,3% so với áp suất ban đầu.',
            isCorrect: true,
            explanation: 'p₂ / p₁ = 4/3 ≈ 1,333 -> áp suất tăng 33,33% (ĐÚNG).',
          },
        ],
        points: 1.0,
      },

      // --- TRÒ 3 ---
      {
        id: 'gk-q3-1',
        type: 'drag_drop',
        gameIndex: 3,
        topic: 'Khí lí tưởng',
        instruction: 'Kéo tên "Quá trình biến đổi trạng thái khí" ở cột trái ghép với "Đặc điểm / Định luật tương ứng" ở cột phải:',
        pairs: [
          {
            id: 'pk1',
            leftItem: 'Quá trình Đẳng nhiệt (T = const)',
            rightItem: 'Định luật Boyle: p₁V₁ = p₂V₂',
          },
          {
            id: 'pk2',
            leftItem: 'Quá trình Đẳng tích (V = const)',
            rightItem: 'Định luật Charles: p₁ / T₁ = p₂ / T₂',
          },
          {
            id: 'pk3',
            leftItem: 'Quá trình Đẳng áp (p = const)',
            rightItem: 'Tỉ số thể tích: V₁ / T₁ = V₂ / T₂',
          },
          {
            id: 'pk4',
            leftItem: 'Mô hình Khí lí tưởng',
            rightItem: 'Các phân tử xem là chất điểm, chỉ tương tác khi va chạm',
          },
        ],
        points: 1.0,
      },

      // --- TRÒ 4 ---
      {
        id: 'gk-q4-1',
        type: 'fill_blank',
        gameIndex: 4,
        topic: 'Khí lí tưởng',
        question: 'Một khối khí lí tưởng có thể tích 4 lít ở áp suất 2 atm. Thực hiện nén đẳng nhiệt khối khí này đến khi thể tích còn 1 lít. Áp suất của khối khí sau khi nén là bao nhiêu atm?',
        formula: 'p_1 \\cdot V_1 = p_2 \\cdot V_2',
        blankPrompt: 'Nhập giá trị áp suất p₂ (atm):',
        prefix: 'p₂ = ',
        suffix: ' atm',
        acceptedAnswers: ['8', '8.0', '8,0'],
        unit: 'atm',
        isNumeric: true,
        numericTolerance: 0.1,
        explanation: 'Áp dụng định luật Boyle cho quá trình đẳng nhiệt: p₁·V₁ = p₂·V₂ => p₂ = (p₁·V₁) / V₂ = (2 · 4) / 1 = 8 atm.',
        points: 1.0,
      },
    ],
  },
  {
    id: 'exam-tong-hop-12',
    title: 'Đề Kiểm Tra Tổng Hợp: Vật Lí 12 (Chuẩn Cấu Trúc 4 Trò)',
    grade: '12',
    subject: 'Vật Lí',
    topic: 'Tổng hợp Vật lí 12 (Nhiệt, Khí, Từ trường, Hạt nhân)',
    description: 'Đề thi toàn diện bao phủ các chủ đề then chốt lớp 12 theo đúng 4 dạng thức đánh giá định hướng năng lực.',
    durationMinutes: 20,
    questions: [
      // --- TRÒ 1: TRẮC NGHIỆM ---
      {
        id: 'th-q1-1',
        type: 'multiple_choice',
        gameIndex: 1,
        topic: 'Từ trường & Cảm ứng điện từ',
        question: 'Đơn vị của từ thông (Φ) trong hệ SI là:',
        options: [
          'Tesla (T)',
          'Vôn (V)',
          'Vơ-be (Wb)',
          'Henri (H)'
        ],
        correctOptionIndex: 2,
        explanation: 'Từ thông qua một diện tích S trong từ trường đều được đo bằng đơn vị Vơ-be (Weber), kí hiệu là Wb (1 Wb = 1 T.m²).',
        points: 0.5,
      },
      {
        id: 'th-q1-2',
        type: 'multiple_choice',
        gameIndex: 1,
        topic: 'Vật lí hạt nhân',
        question: 'Hạt nhân nguyên tử cấu tạo từ các nucleon gồm:',
        options: [
          'Proton và Electron',
          'Proton và Neutron',
          'Neutron và Electron',
          'Positron và Proton'
        ],
        correctOptionIndex: 1,
        explanation: 'Hạt nhân nguyên tử được cấu tạo từ các nucleon, bao gồm các hạt proton (mang điện tích dương +e) và neutron (không mang điện).',
        points: 0.5,
      },
      {
        id: 'th-q1-3',
        type: 'multiple_choice',
        gameIndex: 1,
        topic: 'Vật lí nhiệt',
        question: 'Nhiệt lượng tỏa ra khi ngưng tụ hoàn toàn 0,5 kg hơi nước ở 100 °C (biết nhiệt hoá hơi riêng của nước là L = 2,3·10⁶ J/kg) là:',
        formula: 'Q = L \\cdot m',
        options: [
          '1,15 · 10⁶ J',
          '4,60 · 10⁶ J',
          '2,30 · 10⁶ J',
          '0,575 · 10⁶ J'
        ],
        correctOptionIndex: 0,
        explanation: 'Nhiệt lượng tỏa ra khi ngưng tụ: Q = L.m = (2,3·10⁶) · 0,5 = 1,15·10⁶ J = 1150 kJ.',
        points: 0.5,
      },

      // --- TRÒ 2: ĐÚNG / SAI ---
      {
        id: 'th-q2-1',
        type: 'true_false',
        gameIndex: 2,
        topic: 'Từ trường',
        context: 'Một đoạn dây dẫn thẳng dài L = 0,2 m có dòng điện không đổi I = 5 A chạy qua, đặt vuông góc với các đường sức từ của một từ trường đều có cảm ứng từ B = 0,04 T. Xét tính đúng/sai của các mệnh đề sau:',
        formula: 'F = B \\cdot I \\cdot L \\cdot \\sin\\alpha',
        items: [
          {
            id: 'th-q2-1-a',
            key: 'a',
            statement: 'Góc giữa dây dẫn và đường sức từ là α = 90° nên sin(α) = 1.',
            isCorrect: true,
            explanation: 'Dây dẫn vuông góc với đường sức từ nên α = 90°, sin 90° = 1 (ĐÚNG).',
          },
          {
            id: 'th-q2-1-b',
            key: 'b',
            statement: 'Độ lớn của lực từ tác dụng lên đoạn dây là F = 0,04 N.',
            isCorrect: true,
            explanation: 'F = B.I.L.sin(α) = 0,04 · 5 · 0,2 · 1 = 0,04 N (ĐÚNG).',
          },
          {
            id: 'th-q2-1-c',
            key: 'c',
            statement: 'Nếu đặt dây dẫn song song với các đường sức từ thì lực từ tác dụng lên dây đạt giá trị cực đại.',
            isCorrect: false,
            explanation: 'Khi song song, α = 0° hoặc 180° => sin α = 0 => F = 0 (lực từ bằng 0, không phải cực đại) (SAI).',
          },
          {
            id: 'th-q2-1-d',
            key: 'd',
            statement: 'Chiều của lực từ được xác định bằng quy tắc bàn tay trái.',
            isCorrect: true,
            explanation: 'Lực từ tác dụng lên đoạn dòng điện tuân theo quy tắc bàn tay trái (ĐÚNG).',
          },
        ],
        points: 1.0,
      },

      // --- TRÒ 3: KÉO THẢ NỘI DUNG ---
      {
        id: 'th-q3-1',
        type: 'drag_drop',
        gameIndex: 3,
        topic: 'Tổng hợp Vật lí 12',
        instruction: 'Hãy ghép đúng các "Hiện tượng / Khái niệm Vật Lí 12" với "Bản chất / Ứng dụng thực tiễn":',
        pairs: [
          {
            id: 'pth1',
            leftItem: 'Hiện tượng Cảm ứng điện từ',
            rightItem: 'Nguyên tắc hoạt động của máy phát điện xoay chiều',
          },
          {
            id: 'pth2',
            leftItem: 'Phản ứng Phân hạch hạt nhân',
            rightItem: 'Nguồn năng lượng của nhà máy điện hạt nhân',
          },
          {
            id: 'pth3',
            leftItem: 'Hiện tượng Tự cảm',
            rightItem: 'Xuất hiện trong mạch khi dòng điện qua mạch biến thiên',
          },
          {
            id: 'pth4',
            leftItem: 'Thang nhiệt độ Kelvin (K)',
            rightItem: 'Gốc 0 K tương ứng với độ không tuyệt đối',
          },
        ],
        points: 1.0,
      },

      // --- TRÒ 4: ĐIỀN KHUYẾT ---
      {
        id: 'th-q4-1',
        type: 'fill_blank',
        gameIndex: 4,
        topic: 'Từ trường',
        question: 'Một khung dây phẳng có diện tích S = 0,05 m² đặt trong từ trường đều B = 0,2 T. Vectơ pháp tuyến của mặt phẳng khung dây hợp với vectơ cảm ứng từ góc 60°. Tính từ thông qua diện tích khung dây theo đơn vị Weber (Wb). (Cho cos 60° = 0,5)',
        formula: '\\Phi = B \\cdot S \\cdot \\cos\\alpha',
        blankPrompt: 'Nhập giá trị từ thông Φ (Wb):',
        prefix: 'Φ = ',
        suffix: ' Wb',
        acceptedAnswers: ['0.005', '0,005', '5e-3'],
        unit: 'Wb',
        isNumeric: true,
        numericTolerance: 0.0005,
        explanation: 'Áp dụng công thức từ thông: Φ = B.S.cos(α) = 0,2 · 0,05 · cos(60°) = 0,2 · 0,05 · 0,5 = 0,005 Wb (hoặc 5 · 10⁻³ Wb).',
        points: 1.0,
      },
    ],
  },
];
