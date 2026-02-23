import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { CreditCard, Timer, Gift } from 'lucide-react';
import { useSiteConfig } from '@/hooks/useSiteConfig';

export default function GiftCardPayment() {
  const { config } = useSiteConfig();
  const supportEmail = config.supportEmail || 'support@evalshare.com';
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main className="pt-24 pb-16">
        <div className="bg-gradient-to-br from-amber-50 to-orange-50/60 py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-orange/10 text-brand-orange text-sm font-medium mb-6">
              <Gift className="w-4 h-4" />
              <span>如何使用礼品卡支付</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              如何使用礼品卡支付
            </h1>
            <p className="text-sm text-gray-600">
              适用于暂时没有美国信用卡的同学
            </p>
          </div>
        </div>

        <div className="py-12">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 text-sm text-gray-700 leading-relaxed">
            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">
                1. 为什么我们支持礼品卡支付
              </h2>
              <p>
                很多留学生在美国刚开始求职时，还没有本人的信用卡或借记卡。
                为了让这部分同学也能顺利使用我们的服务，我们支持通过合规渠道购买的礼品卡进行支付。
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">
                2. 支持的礼品卡类型
              </h2>
              <ul className="space-y-2">
                <li>• Amazon Gift Card</li>
                <li>• Apple Gift Card / App Store &amp; iTunes Gift Card</li>
                <li>• Visa / Mastercard 预付礼品卡 Prepaid Gift Cards</li>
                <li>• 其他经官方渠道购买的国际品牌礼品卡（视具体活动说明为准）</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">
                3. 支付步骤
              </h2>
              <ol className="list-decimal list-inside space-y-2">
                <li>在官方渠道购买上述任意一类礼品卡，确认卡片尚未使用。</li>
                <li>在我们的定价或支付页面选择“礼品卡支付 Gift Card Payment”。</li>
                <li>按提示提交卡号、面值以及截图或照片证明。</li>
                <li>提交后，请保持邮箱或消息渠道畅通，以便接收充值完成通知。</li>
              </ol>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">
                4. 面值与到账时间
              </h2>
              <div className="space-y-2">
                <p>
                  我们目前接受常见面值的礼品卡（例如 25 / 50 / 100 美元），具体可在支付页面查看。
                </p>
                <p>
                  审核与入账通常需要 1–6 小时，以便我们完成安全校验与资金结算。
                </p>
              </div>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">
                5. 风险与合规说明
              </h2>
              <ul className="space-y-2">
                <li>• 只接受通过正规渠道购买且来源合法的礼品卡。</li>
                <li>• 一经核销，礼品卡不予退还或更换。</li>
                <li>• 如发现疑似欺诈、盗刷或洗钱风险，我们有权拒绝交易并向支付机构报告。</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">
                6. 联系方式
              </h2>
              <p className="flex flex-wrap items-center gap-2">
                <CreditCard className="w-4 h-4 text-brand-orange" />
                如需使用礼品卡支付或遇到问题，请发送邮件至{' '}
                <a
                  href={`mailto:${supportEmail}`}
                  className="text-brand-orange hover:underline"
                >
                  {supportEmail}
                </a>
                ，并附上礼品卡相关信息，我们会在 1–6 小时内处理。
              </p>
              <p className="flex items-center gap-2 text-gray-600">
                <Timer className="w-4 h-4 text-brand-orange" />
                处理时效：通常为 1–6 小时。
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
