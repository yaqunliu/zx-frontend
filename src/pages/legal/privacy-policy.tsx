import { ArrowLeft } from "lucide-react";

interface PrivacyPolicyProps {
  onBack: () => void;
}

export function PrivacyPolicy({ onBack }: PrivacyPolicyProps) {
  return (
    <div className="h-full w-full bg-white flex flex-col">
      <div className="flex items-center px-4 py-3 border-b border-slate-200 flex-shrink-0">
        <button
          onClick={onBack}
          className="p-1 rounded-lg hover:bg-slate-100 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-slate-700" />
        </button>
        <h1 className="flex-1 text-center text-lg font-semibold text-slate-800 pr-6">
          隐私政策
        </h1>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-6 text-slate-700 text-sm leading-relaxed space-y-4">
        <p className="text-slate-400 text-xs text-center">
          更新日期：2026年1月23日 &nbsp;&nbsp; 生效日期：2026年1月23日
        </p>

        <p>
          金融研报助手（以下简称"本平台"或"我们"）深知个人信息对您的重要性，我们将按照法律法规的规定，采取相应安全保护措施，尽力保护您的个人信息安全。在您使用本平台服务前，请仔细阅读并充分理解本《隐私政策》。
        </p>

        <div className="border border-rose-200 bg-rose-50 rounded-lg p-4">
          <p className="text-rose-700 font-medium">
            一、本平台承诺遵循以下基本原则开展个人信息处理活动：
          </p>
          <ol className="list-decimal pl-5 mt-2 space-y-2">
            <li>
              <strong>合法性基础：</strong>
              仅在具有合法处理依据的情况下处理您的个人信息
              <span className="text-blue-600 underline decoration-blue-600">
                （同意、合同履行、法定义务等）
              </span>
            </li>
            <li>
              <strong>最少必要：</strong>
              仅收集实现处理目的所必需的最少个人信息，不得过度收集
            </li>
            <li>
              <strong>明确目的：</strong>
              收集个人信息的目的仅限于本政策披露之用途，不用于未经披露的其他目的
            </li>
            <li>
              <strong>公开透明：</strong>
              确保本政策内容公开、易读、可访问，便于您知悉个人信息处理情况
            </li>
            <li>
              <strong>准确性与数据最小化：</strong>
              确保个人信息准确、及时更新，存储期限不超过处理目的所需的最短时间
            </li>
          </ol>
        </div>

        <h2 className="text-base font-semibold text-slate-800 pt-2">
          二、我们收集的信息
        </h2>
        <p>为了向您提供服务，我们会收集以下必要的信息：</p>

        <h3 className="font-semibold text-slate-800">
          1. 手机号码（登录凭证）
        </h3>
        <ul className="list-disc pl-5 space-y-1">
          <li>
            <strong>收集目的：</strong>
            仅用于账号登录和身份验证，作为您的唯一登录凭证，属于实名认证的必要信息。
          </li>
          <li>
            <strong>收集方式：</strong>
            由您在登录时主动输入。
          </li>
          <li>
            <strong className="text-slate-900">
              郑重声明：我们收集手机号码的唯一目的是用作登录凭证和身份识别。我们不会将您的手机号码用于电话营销、短信推广、广告推送，也不会将手机号码出售、出租、共享给任何第三方用于营销目的。
            </strong>
          </li>
          <li className="text-slate-900">
            <strong>信息接收方：</strong>
            腾讯云短信服务
          </li>
        </ul>

        <h3 className="font-semibold text-slate-800">2. 短信验证码</h3>
        <ul className="list-disc pl-5 space-y-1">
          <li>
            <strong>收集目的：</strong>用于验证手机号码的真实性。
          </li>
          <li>
            验证码有效期为5分钟，使用后即标记为已使用，不再保留有效验证码；验证码仅用于一次性验证，不存储于用户设备或服务端。
          </li>
        </ul>

        <h3 className="font-semibold text-slate-800">3. 服务使用记录</h3>
        <ul className="list-disc pl-5 space-y-1">
          <li>
            您生成的研报记录、营销分析记录、问答对话记录，用于提供历史记录查询功能，属于基于AI自动化决策生成的服务记录。
          </li>
          <li>
            这些记录仅对您本人可见，其他用户无法访问。本平台通过自动化决策（AI模型）生成研报内容，该决策对您的权益无重大影响，但您有权要求说明并拒绝。
          </li>
        </ul>

        <h3 className="font-semibold text-slate-800">4. 日志信息</h3>
        <ul className="list-disc pl-5 space-y-1">
          <li>包括登录IP地址、登录时间、设备基本信息。</li>
          <li>
            此类信息仅用于安全审计和异常登录检测，以保障您的账号安全，不会用于其他目的；上述信息的存储期限为180日，存储期满后自动删除。
          </li>
        </ul>

        <h2 className="text-base font-semibold text-slate-800 pt-2">
          三、我们不会收集的信息
        </h2>
        <p>为了让您更加安心，我们在此明确说明以下信息我们不会收集：</p>
        <ul className="list-disc pl-5 space-y-1">
          <li>
            您的真实姓名、身份证号等身份证明信息（法律法规另有要求或为您提供需实名认证的特定服务时除外）。
          </li>
          <li>您的银行账户、证券账户等金融账户信息</li>
          <li>您的通讯录、短信、通话记录</li>
          <li>您的精确地理位置信息（GPS定位）</li>
          <li>您的相册、摄像头等设备权限内容</li>
          <li>
            本平台不收集生物识别信息（如指纹、人脸识别数据）、宗教信仰信息、性取向信息、医疗健康信息及不满十四周岁未成年人信息。
          </li>
        </ul>

        <h2 className="text-base font-semibold text-slate-800 pt-2">
          四、信息的使用
        </h2>
        <p>我们收集的信息仅用于以下目的：</p>
        <ol className="list-decimal pl-5 space-y-1">
          <li>
            <strong>身份验证：</strong>
            通过手机号码和短信验证码验证您的身份，确保账号安全。
          </li>
          <li>
            <strong>提供服务：</strong>
            为您生成研报、营销分析、智能问答等核心功能。
          </li>
          <li>
            <strong>历史记录：</strong>
            保存您的使用记录以便您随时查阅过往报告和对话。
          </li>
          <li>
            <strong>安全保障：</strong>
            通过登录日志监测异常行为，保护您的账号安全。
          </li>
          <li>
            <strong>服务优化：</strong>
            基于匿名化、去标识化的统计数据改进服务质量。
          </li>
          <li>
            <strong>合规应对：</strong>
            根据法律法规要求、司法或行政调查需要提供相关信息。
          </li>
        </ol>

        <h2 className="text-base font-semibold text-slate-800 pt-2">
          五、信息的存储与保护
        </h2>
        <ol className="list-decimal pl-5 space-y-1">
          <li>
            您的个人信息存储在中华人民共和国大陆范围内的安全服务器上，我们不会将您的个人信息传输至境外。
          </li>
          <li>
            我们采用行业通行的安全技术和管理措施保护您的个人信息，包括但不限于数据加密传输（HTTPS）、访问权限控制、安全审计日志等。
          </li>
          <li>
            您的登录令牌（Token）采用JWT加密技术，并存储在安全的服务端缓存中，退出登录后立即失效。
          </li>
          <li>短信验证码采用有效期机制（5分钟），过期后自动失效。</li>
          <li>
            若发生个人信息泄露事件，我们将按照法律法规要求，在合理时间内向受影响用户及有关主管部门通知，并采取补救措施。
          </li>
        </ol>

        <h2 className="text-base font-semibold text-slate-800 pt-2">
          六、信息的共享与披露
        </h2>
        <p>
          <strong>
            我们不会主动向任何第三方共享、出售或披露您的个人信息，
          </strong>
          但以下情形除外：
        </p>
        <ol className="list-decimal pl-5 space-y-1">
          <li>
            <strong>短信服务提供商：</strong>
            为了向您发送登录验证码，我们需要将您的手机号码提供给短信服务提供商（腾讯云短信服务）。该服务商仅用于发送验证码，不会将您的手机号码用于任何其他目的。
          </li>
          <li>
            <strong>法律法规要求：</strong>
            根据法律法规的规定，诉讼争议解决需要，或行政、司法等有权机关依法提出的要求，我们可能会披露您的相关信息。
          </li>
          <li>
            <strong>安全保护：</strong>
            为保护您或公众的人身财产安全免遭侵害而有必要提供的情形。
          </li>
          <li>
            <strong>向境外提供信息：</strong>
            目前我们不会将您的个人信息传输至中华人民共和国境外。如因业务发展需要确需向境外提供的，我们将按照法律规定通过国家网信部门组织的安全评估，或经专业机构认证的个人信息保护认证，并向您告知境外接收方信息、联系方式及您向境外行使权利的途径。
          </li>
        </ol>

        <h2 className="text-base font-semibold text-slate-800 pt-2">
          七、您的权利
        </h2>
        <p>
          根据相关法律法规，您对您的个人信息享有以下权利。我们承诺保障您的权利行使，并提供以下具体操作路径：
        </p>
        <ol className="list-decimal pl-5 space-y-1">
          <li>
            <strong>查询权：</strong>
            您有权查询我们是否持有您的个人信息以及持有的内容。
          </li>
          <li>
            <strong>更正权：</strong>
            当您发现我们持有的您的个人信息有错误时，您有权要求我们更正。
          </li>
          <li>
            <strong>删除权：</strong>
            在符合法定条件的情况下，您有权要求我们删除您的个人信息。
          </li>
          <li>
            <strong>注销账号：</strong>
            您有权注销您的账号。账号注销后，我们将在合理期限内（不多于15个工作日）删除或匿名化处理您的个人信息，但法律法规另有规定的除外。
          </li>
          <li>
            <strong>撤回同意：</strong>
            您有权随时撤回此前作出的同意。撤回同意不影响此前基于同意进行的处理活动，撤回同意后，我们将不向您继续提供需要您的同意才能进行的任何服务。
          </li>
          <li>
            <strong>查阅、复制权：</strong>
            您有权查阅、复制我们持有的您的个人信息。
          </li>
        </ol>
        <p>如需行使上述权利，请通过本政策末尾的联系方式与我们联系。</p>

        <h2 className="text-base font-semibold text-slate-800 pt-2">
          八、未成年人保护
        </h2>
        <p>
          如果您是已满14岁未满18周岁的未成年人，请在法定监护人的陪同和指导下阅读本政策，并在取得法定监护人同意后使用本平台服务。如果您是未满14岁的未成年人，请勿使用本平台。
          如我们发现有意收集不满14周岁未成年人个人信息，我们将立即删除相关数据并终止服务。
        </p>

        <h2 className="text-base font-semibold text-slate-800 pt-2">
          九、Cookie与本地存储
        </h2>
        <ol className="list-decimal pl-5 space-y-1">
          <li>
            本平台使用浏览器本地存储（localStorage）保存您的登录状态令牌，以便您在关闭浏览器后再次访问时无需重新登录。
          </li>
          <li>该存储内容不包含您的手机号码明文或其他敏感个人信息。</li>
          <li>您可以通过清除浏览器数据的方式随时清除这些本地存储信息。</li>
        </ol>

        <h2 className="text-base font-semibold text-slate-800 pt-2">
          十、生成式人工智能服务特别条款
        </h2>
        <p>本平台就AI服务作如下特别披露：</p>
        <ol className="list-decimal pl-5 space-y-1">
          <li>
            <strong>AI服务性质：</strong>
            本平台提供的研报生成、营销分析、智能问答服务属于生成式人工智能服务，生成内容由AI模型自动输出，不代表本平台立场或专业意见。
          </li>
          <li>
            <strong>内容标识义务：</strong>
            依据《生成式AI暂行办法》第12条，本平台生成的内容均带有"AI生成"显著标识（如页眉水印、内容底部标注等），便于用户识别。
          </li>
          <li>
            <strong>训练数据来源：</strong>
            本平台AI模型训练所用数据来源于公开市场信息、授权高质量金融数据语料，我们承诺不利用违规获取的数据训练模型。
          </li>
          <li>
            <strong>违规内容处理：</strong>
            本平台已建立内容过滤机制，防止生成违法违规、有害社会秩序的内容。依据《生成式AI暂行办法》第9条，我们不对未成年人提供服务，用户注册须完成实名认证（手机号码验证）。
          </li>
          <li>
            <strong>投诉与申诉：</strong>
            如您认为AI生成内容侵害您的合法权益，或对本平台AI服务有任何投诉意见，请通过第十章联系方式提出。我们将在15个工作日内回复处理意见。
          </li>
          <li>
            <strong>模型更新通知：</strong>
            如本平台AI模型发生重大更新影响服务质量或信息处理方式，我们将提前在平台公告并更新本政策。
          </li>
        </ol>
        <h2 className="text-base font-semibold text-slate-800 pt-2">
          十一、隐私政策的修订
        </h2>
        <p>
          我们将根据法律法规变化、业务调整、技术升级及监管要求，不时修订本隐私政策。修订后的政策将在本平台上公布，自公布之日起生效。如涉及对您个人信息权益有重大影响的变更，我们将通过平台通知等方式提前告知您。如您在协议修订后继续使用本平台服务，即视为您同意接受修订后的协议。
        </p>
        <h2 className="text-base font-semibold text-slate-800 pt-2">
          十二、联系我们
        </h2>
        <p>
          如您对本隐私政策有任何疑问、意见或需要行使您的个人信息权利，请通过以下方式联系我们：
        </p>
        <ul className="list-disc pl-5 space-y-1">
          <li>平台网址：www.zxproai.com.cn</li>
        </ul>
        <ul className="list-disc pl-5 space-y-1">
          <li>
            <strong>个人信息保护事宜联系邮箱：</strong>【
            @.com.cn】（如需联系个人信息保护负责人）
          </li>
        </ul>
        <ul className="list-disc pl-5 space-y-1">
          <li>
            <strong>客服响应时限：</strong>
            我们将在收到您的请求后15个工作日内予以回复，复杂情形可延长至30个工作日，届时将提前告知您延期原因。
          </li>
        </ul>

        <div className="pt-4 pb-8 text-slate-400 text-xs text-center">
          — 以上为《隐私政策》全部内容 —
        </div>
      </div>
    </div>
  );
}
