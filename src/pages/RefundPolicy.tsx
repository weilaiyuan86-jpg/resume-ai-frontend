import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { FileText, CreditCard, Clock } from 'lucide-react';
import { useSiteConfig } from '@/hooks/useSiteConfig';

export default function RefundPolicy() {
  const { config } = useSiteConfig();
  const supportEmail = config.supportEmail || 'support@evalshare.com';
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main className="pt-24 pb-16">
        <div className="bg-gradient-to-br from-amber-50 to-orange-50/60 py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-orange/10 text-brand-orange text-sm font-medium mb-6">
              <FileText className="w-4 h-4" />
              <span>退款与取消政策</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              退款与取消政策
            </h1>
            <p className="text-sm text-gray-600">
              最后更新日期：2024-01-01
            </p>
            <p className="mt-4 text-sm text-gray-700 max-w-2xl mx-auto">
              我们希望在保证数字产品公平使用的前提下，尽可能为你提供清晰、可预期的退款体验：如因系统故障或重复扣款等技术问题，会优先为你处理并安排退款。
            </p>
          </div>
        </div>

        <div className="py-12 border-b">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 text-gray-700 text-sm leading-relaxed">
            <p>
              本《退款与取消政策》（“本政策”）适用于你在 EvalShare 平台上购买的所有付费服务，包括但不限于
              ATS 诊断、AI 简历优化、模板与报告等数字产品。
            </p>
            <p>
              由于我们的服务属于即时交付的数字产品（instant digital services），一旦系统生成诊断报告、
              AI 优化结果或简历文档，即视为服务已经完成交付。我们不会因为「单纯不满意结果」而在服务完成后无条件退款，但在出现技术问题或重复扣款时，会尽力为你解决并安排退款。
            </p>
          </div>
        </div>

        <div className="py-12">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <section className="space-y-4">
              <h2 className="text-xl font-semibold text-foreground">
                1. 不可退款项目
              </h2>
              <ul className="space-y-2 text-sm text-gray-700 leading-relaxed">
                <li>
                  1.1 一旦 AI 诊断报告、评分结果或优化建议已经生成，相关订单不支持退款或部分退款。
                  Once an AI report, score, or optimization result has been generated, the order
                  becomes non-refundable.
                </li>
                <li>
                  1.2 一旦简历、求职信或其他文档已生成或导出，同一订单下的金额不予退还。
                </li>
                <li>
                  1.3 因用户操作失误（重复购买、提交错误文件等）导致的结果，原则上不支持退款。
                </li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-semibold text-foreground">
                2. 可申请退款场景
              </h2>
              <ul className="space-y-2 text-sm text-gray-700 leading-relaxed">
                <li>
                  2.1 在订单支付完成后，如因系统故障导致 24 小时内未能生成任何报告或文档，您可以通过
                  支持渠道申请全额退款。
                </li>
                <li>
                  2.2 因重复扣款（duplicate charge）或明显技术错误产生的异常订单，经核实后可以退款。
                </li>
                <li>
                  2.3 任何退款申请都需要通过客服渠道提交，并提供相关支付凭证。
                </li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-semibold text-foreground">
                3. 取消订阅
              </h2>
              <ul className="space-y-2 text-sm text-gray-700 leading-relaxed">
                <li>
                  3.1 订阅类产品您可随时取消，取消将在当前计费周期结束时生效。
                </li>
                <li>
                  3.2 已经产生的计费周期费用不予退还，除非法律另有强制性规定。
                </li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-semibold text-foreground">
                4. 争议与拒付
              </h2>
              <ul className="space-y-2 text-sm text-gray-700 leading-relaxed">
                <li>
                  4.1 如您对订单有疑问，请优先通过联系我们页面与我们取得联系，我们会协助核查并给出解决
                  方案。
                </li>
                <li>
                  4.2 如您直接向发卡行发起拒付（chargeback），我们保留向发卡行提交证据（包括服务已
                  交付记录）的权利。
                </li>
                <li>
                  4.3 在争议处理期间，我们可能会暂时限制相关账户的部分功能，以防止进一步风险。
                </li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-semibold text-foreground">
                5. 退款流程
              </h2>
              <div className="space-y-2 text-sm text-gray-700 leading-relaxed">
                <p>
                  如您符合本政策中的退款条件，请通过邮箱{' '}
                  <a
                    href={`mailto:${supportEmail}`}
                    className="text-blue-600 hover:underline"
                  >
                    {supportEmail}
                  </a>{' '}
                  提交申请，并附上订单号、支付截图以及问题说明。
                </p>
                <p>
                  经核实无误后，我们将在 7–10 个工作日内完成退款处理。
                </p>
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-semibold text-foreground">
                6. 联系方式
              </h2>
              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-700">
                <div className="inline-flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-brand-orange" />
                  <span>账单与支付相关问题：</span>
                  <a
                    href={`mailto:${supportEmail}`}
                    className="text-brand-orange hover:underline"
                  >
                    {supportEmail}
                  </a>
                </div>
                <div className="inline-flex items-center gap-2">
                  <Clock className="w-4 h-4 text-brand-orange" />
                  <span>处理时效：7–10 个工作日</span>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
