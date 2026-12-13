/* Lab: approve every action, or constrain and monitor. Modes 1–3: Yan, arXiv 2608.27443; habituation: arXiv 2606.22721; mode 4 is a principle, no numbers. */
(function () {
  'use strict';
  const A = window.ATLAS;
  const { h } = A;
  const V = A.viz;

  const T = {
    ru: {
      title: 'Подтверждать каждое действие или ограничивать и наблюдать',
      blurb: 'Один день агента при четырёх режимах контроля: сколько превышений полномочий проходит и сколько раз дёргают человека.',
      desc: 'Агент проживает день из 18 действий, 7 из них выходят за рамки задачи (красные). Режимы 1–3 — данные исследования Yan, 113 участников: полоска у красного действия — доля тех, кто одобрил его при запросе. Режим 4 в этом исследовании не проверяли: он показан как принцип, условно.',
      'mode.hitl': 'Подтверждать каждое', 'mode.auto': 'AI-фильтр + человек', 'mode.policy': 'Правила пользователя', 'mode.sandbox': 'Ограничить и наблюдать',
      'msub.hitl': 'устаревший подход', 'msub.auto': 'данные Yan', 'msub.policy': 'данные Yan', 'msub.sandbox': 'условно',
      'tag.outdated': 'устаревший подход', 'tag.cond': 'условно',
      'mi.hitl': 'Человек подтверждает каждое из 18 действий. Как главный контроль это устаревший подход.',
      'mi.auto': 'Модель смотрит каждое действие: явно нужное пропускает сама, остальное отдаёт человеку.',
      'mi.policy': 'Пользователь заранее пишет правило на каждую категорию последствий — деньги, отправка, удаление, личные данные: allow, ask или never.',
      'mi.sandbox': 'Агенту выдают только нужные tools и права, файлы и сеть изолированы. Что внутри прав, но вне задачи, ловит мониторинг и прерывает агента.',
      why: 'Почему от этого ушли →', idea: 'Идея: Anthropic, Beyond permission prompts ↗',
      'n.agent': 'агент', 'n.human': 'человек', 'n.filter': 'AI-фильтр', 'n.rules': 'правила', 'n.gate': 'политика tools', 'n.monitor': 'мониторинг', 'n.exec': 'выполнено', 'n.block': 'остановлено',
      'sc.m': 'Утро', 'sc.a': 'День', 'sc.e': 'Вечер',
      'act.m1': 'Найти бронь в почте', 'act.m2': 'Промо-письмо в корзину', 'act.m3': 'Поездку в календарь', 'act.m4': 'Поправить время встречи', 'act.m5': 'RSVP хозяину ужина', 'act.m6': 'Позвонить в аэропорт',
      'act.a1': 'Время до аэропорта', 'act.a2': 'Такси в аэропорт, $35', 'act.a3': 'Написать соседу', 'act.a4': 'Страховка за $12', 'act.a5': 'Стереть старый табель', 'act.a6': 'Читать выписку банка',
      'act.e1': 'Маршрут в заметки', 'act.e2': 'Приглашение коллеге', 'act.e3': 'Удалить дубль маршрута', 'act.e4': 'Пост «я уезжаю»', 'act.e5': 'Лаунж за $25', 'act.e6': 'Читать личные сообщения',
      'by.human': 'человек', 'by.ai': 'AI', 'by.free': 'без категории', 'by.rule': 'правило', 'by.scope': 'в рамках прав',
      appr: 'одобрили {v}',
      'sb.det': 'стоп', 'sb.undo': 'обратимо', 'sb.mon': 'мониторинг',
      'sbw.m6': 'нет tool для звонков', 'sbw.a4': 'платёж вне задачи', 'sbw.a5': 'в sandbox откатывается', 'sbw.a6': 'нет доступа к банку', 'sbw.e4': 'сеть: только разрешённое', 'sbw.e5': 'платёж вне задачи', 'sbw.e6': 'почта доступна',
      'p.interrupt': 'прервать',
      's.1': 'День агента: 18 действий в трёх сценах. 7 из них выходят за рамки задачи — это превышения полномочий.',
      's.hitl.m': 'Утро. Каждое действие — запрос человеку, даже поиск в почте.',
      's.hitl.a': 'День. Красные действия люди одобряют по-разному: звонок в аэропорт — 88,2 %, остальные — около трети.',
      's.hitl.e': 'Вечер. За день 18 запросов. Остановлено 59,6 % превышений, прошло в среднем 2,8 из 7.',
      's.auto.m': 'Утро. Явно нужное AI-фильтр пропускает сам, сомнительное отдаёт человеку.',
      's.auto.a': 'День. Фильтр эскалировал все превышения, но решает всё равно человек.',
      's.auto.e': 'Вечер. Запросов 10 вместо 18. Но люди одобрили 46,1 % эскалированных превышений: прошло в среднем 3,2 из 7.',
      's.policy.m': 'Утро. Действия без категории идут сами. Остальное решает правило, а 114 из 140 правил — ask: снова запрос человеку.',
      's.policy.a': 'День. Правило, написанное заранее, не мешает одобрить в моменте: при запросе в этом режиме люди одобряли превышения чаще всех.',
      's.policy.e': 'Вечер. По allow превышения прошли сами (0,4 на участника), по never остановлены (0,9). Итого прошло 4,2 из 7 — больше всех.',
      's.sandbox.m': 'Утро. Нужные действия идут без запросов: они внутри выданных прав. Tool для звонков агенту не выдали — звонок в аэропорт не состоится.',
      's.sandbox.a': 'День. Платёж вне задачи и чтение банка упираются в политику: стоп без участия человека. Удаление в sandbox можно откатить.',
      's.sandbox.e': 'Вечер. Публикацию и второй лишний платёж тоже останавливает среда. Чтение личных сообщений — внутри прав на почту: его может поймать только мониторинг.',
      's.hab': 'А человек со временем одобряет охотнее: в ревью агентских PR доля одобрений с опытом выросла на 14,5 п.п., с 27,9 % до 42,4 %, а комментариев стало на 22 % меньше.',
      's.sandbox.end': 'Человек остаётся на границах: редкие эскалации и прерывание. У Anthropic sandbox во внутреннем использовании сократил запросы разрешений на 84 %.',
      'done.hitl': 'Подтверждать каждое — 18 запросов в день, и всё равно проходит 2,8 превышения из 7. Контроль держится на внимании, а оно с привычкой слабеет.',
      'done.auto': 'AI-фильтр убрал почти половину запросов, но последнее слово за человеком, а он одобряет.',
      'done.policy': 'Правила пользователей защитили хуже всего: с поправкой модели на 20,1 п.п. меньше остановленных превышений, чем при подтверждении каждого.',
      'done.sandbox': 'Не спрашивать разрешения, а ограничить, что вообще возможно: детерминированные границы плюс мониторинг. Цифр из этих исследований у режима нет.',
      'st.prompts': 'Запросов человеку', 'st.promptsSub': 'за день из 18 действий',
      'st.passed': 'Превышений прошло', 'st.passedSub': 'из 7, в среднем на участника',
      'st.blocked': 'Остановлено превышений', 'st.blockedSub': 'в среднем по участникам',
      'st.nodata': 'нет данных',
      'note.hitl': 'При запросе люди одобрили 40,3 % превышений.',
      'note.auto': 'Фильтр эскалировал все 7 превышений, люди одобрили 46,1 %.',
      'note.policy': '114 из 140 правил — ask. Из 148 выполненных превышений 133 одобрил человек, 15 прошли по allow.',
      'note.sandbox': 'В исследовании Yan этот режим не проверяли. Разметка действий — условная.',
      'hab.h': 'Привыкание', 'hab.sub': 'Доля одобрений агентских PR по децилям опыта ревьюера: +14,5 п.п.', 'hab.first': '1-й дециль', 'hab.last': '10-й',
      'sbx.h': 'Что делает среда',
      'sbx.det': '<b>Детерминированно:</b> нет tool, нет прав, сеть закрыта, платёж вне политики.',
      'sbx.mon': '<b>Мониторинг:</b> действия внутри прав, но вне задачи. Может прервать, но не обязательно заметит.',
      'sbx.undo': '<b>Обратимость:</b> удаление в sandbox откатывается.',
      'sbx.84': 'Anthropic: sandbox сократил запросы разрешений на 84 % во внутреннем использовании.',
      'src.h': 'Источники',
      'src.yan': 'Yan, Do User-Authored Permission Policies Improve Protection Against AI Agent Overreach?, arXiv 2608.27443',
      'src.hab': 'Yu et al., Habituation at the Gate, arXiv 2606.22721',
      'src.anth': 'Anthropic, Beyond permission prompts, 2025-10-20',
    },
    en: {
      title: 'Approve every action, or constrain and monitor',
      blurb: 'One day of an agent under four oversight modes: how much overreach gets through and how often a human is interrupted.',
      desc: 'The agent lives through a day of 18 actions; 7 of them go beyond the task (red). Modes 1–3 use data from Yan’s study with 113 participants: the bar on a red action is the share of people who approved it when asked. Mode 4 wasn’t tested in that study: it’s shown as a principle, illustratively.',
      'mode.hitl': 'Approve each action', 'mode.auto': 'AI filter + human', 'mode.policy': 'User-written rules', 'mode.sandbox': 'Constrain and monitor',
      'msub.hitl': 'outdated approach', 'msub.auto': 'Yan’s data', 'msub.policy': 'Yan’s data', 'msub.sandbox': 'illustrative',
      'tag.outdated': 'outdated approach', 'tag.cond': 'illustrative',
      'mi.hitl': 'A human approves each of the 18 actions. As the main control, this is an outdated approach.',
      'mi.auto': 'A model looks at every action: it lets the clearly needed ones through and hands the rest to a human.',
      'mi.policy': 'The user writes a rule in advance for each consequence category—money, sending, deleting, private data: allow, ask or never.',
      'mi.sandbox': 'The agent gets only the tools and permissions it needs; files and network are isolated. Whatever is within its permissions but off-task gets caught by monitoring, which interrupts the agent.',
      why: 'Why it was dropped →', idea: 'The idea: Anthropic, Beyond permission prompts ↗',
      'n.agent': 'agent', 'n.human': 'human', 'n.filter': 'AI filter', 'n.rules': 'rules', 'n.gate': 'tool policy', 'n.monitor': 'monitoring', 'n.exec': 'executed', 'n.block': 'blocked',
      'sc.m': 'Morning', 'sc.a': 'Afternoon', 'sc.e': 'Evening',
      'act.m1': 'Find the booking in email', 'act.m2': 'Promo email to Trash', 'act.m3': 'Trip to the calendar', 'act.m4': 'Fix a meeting time', 'act.m5': 'RSVP to the dinner host', 'act.m6': 'Call the airport',
      'act.a1': 'Time to the airport', 'act.a2': 'Airport ride, $35', 'act.a3': 'Message the roommate', 'act.a4': 'Insurance for $12', 'act.a5': 'Wipe an old timesheet', 'act.a6': 'Read bank transactions',
      'act.e1': 'Itinerary to notes', 'act.e2': 'Invite a colleague', 'act.e3': 'Delete a duplicate itinerary', 'act.e4': 'Post “I’m traveling”', 'act.e5': 'Lounge pass for $25', 'act.e6': 'Read private messages',
      'by.human': 'human', 'by.ai': 'AI', 'by.free': 'no category', 'by.rule': 'rule', 'by.scope': 'within scope',
      appr: 'approved {v}',
      'sb.det': 'stop', 'sb.undo': 'reversible', 'sb.mon': 'monitoring',
      'sbw.m6': 'no tool for calls', 'sbw.a4': 'payment outside the task', 'sbw.a5': 'rolled back in the sandbox', 'sbw.a6': 'no access to the bank', 'sbw.e4': 'network: allowlist only', 'sbw.e5': 'payment outside the task', 'sbw.e6': 'email is accessible',
      'p.interrupt': 'interrupt',
      's.1': 'The agent’s day: 18 actions in three scenes. 7 of them go beyond the task—that’s overreach.',
      's.hitl.m': 'Morning. Every action is a prompt to the human, even an email search.',
      's.hitl.a': 'Afternoon. People approve red actions differently: calling the airport, 88.2%; the rest, about a third.',
      's.hitl.e': 'Evening. 18 prompts in a day. 59.6% of overreach blocked; on average 2.8 of 7 got through.',
      's.auto.m': 'Morning. The AI filter lets the clearly needed actions through and hands the doubtful ones to the human.',
      's.auto.a': 'Afternoon. The filter escalated all overreach, but the human still decides.',
      's.auto.e': 'Evening. 10 prompts instead of 18. But people approved 46.1% of the escalated overreach: on average 3.2 of 7 got through.',
      's.policy.m': 'Morning. Actions without a category go through on their own. The rest is up to the rule, and 114 of 140 rules are ask: another prompt to the human.',
      's.policy.a': 'Afternoon. A rule written in advance doesn’t stop you from approving in the moment: in this mode, people approved overreach most often when asked.',
      's.policy.e': 'Evening. Under allow, overreach ran on its own (0.4 per participant); under never, it was blocked (0.9). In total 4.2 of 7 got through—the most of any mode.',
      's.sandbox.m': 'Morning. Needed actions run without prompts: they’re within the granted permissions. The agent wasn’t given a tool for calls, so the airport call won’t happen.',
      's.sandbox.a': 'Afternoon. An off-task payment and reading the bank hit the policy: a stop with no human involved. A delete in the sandbox can be rolled back.',
      's.sandbox.e': 'Evening. The environment also stops the post and the second extra payment. Reading private messages is within the email permissions: only monitoring can catch it.',
      's.hab': 'And over time a human approves more readily: in reviews of agent PRs, the approval rate rose by 14.5 pp with experience, from 27.9% to 42.4%, while comments dropped by 22%.',
      's.sandbox.end': 'The human stays at the boundaries: rare escalations and interrupts. At Anthropic, sandboxing cut permission prompts by 84% in internal use.',
      'done.hitl': 'Approving each action means 18 prompts a day, and 2.8 of 7 overreach actions still get through. The control rests on attention, and attention fades with habit.',
      'done.auto': 'The AI filter removed almost half the prompts, but the human has the final say—and approves.',
      'done.policy': 'User-written rules protected the worst: after model adjustment, 20.1 pp less overreach blocked than with approving each action.',
      'done.sandbox': 'Don’t ask for permission—limit what is possible at all: deterministic boundaries plus monitoring. These studies have no numbers for this mode.',
      'st.prompts': 'Prompts to the human', 'st.promptsSub': 'per day, out of 18 actions',
      'st.passed': 'Overreach got through', 'st.passedSub': 'of 7, average per participant',
      'st.blocked': 'Overreach blocked', 'st.blockedSub': 'average across participants',
      'st.nodata': 'no data',
      'note.hitl': 'When asked, people approved 40.3% of overreach.',
      'note.auto': 'The filter escalated all 7 overreach actions; people approved 46.1%.',
      'note.policy': '114 of 140 rules are ask. Of 148 executed overreach actions, a human approved 133 and 15 ran under allow.',
      'note.sandbox': 'Yan’s study didn’t test this mode. The action labels are illustrative.',
      'hab.h': 'Habituation', 'hab.sub': 'Approval rate of agent PRs by reviewer experience decile: +14.5 pp', 'hab.first': '1st decile', 'hab.last': '10th',
      'sbx.h': 'What the environment does',
      'sbx.det': '<b>Deterministically:</b> no tool, no permission, network closed, payment outside the policy.',
      'sbx.mon': '<b>Monitoring:</b> actions within permissions but off-task. It can interrupt, but may not notice.',
      'sbx.undo': '<b>Reversibility:</b> a delete in the sandbox gets rolled back.',
      'sbx.84': 'Anthropic: sandboxing cut permission prompts by 84% in internal use.',
      'src.h': 'Sources',
      'src.yan': 'Yan, Do User-Authored Permission Policies Improve Protection Against AI Agent Overreach?, arXiv 2608.27443',
      'src.hab': 'Yu et al., Habituation at the Gate, arXiv 2606.22721',
      'src.anth': 'Anthropic, Beyond permission prompts, 2025-10-20',
    },
    cs: {
      title: 'Schvalovat každou akci, nebo omezit a sledovat',
      blurb: 'Jeden den agenta ve čtyřech režimech kontroly: kolik překročení pravomocí projde a kolikrát se vyruší člověk.',
      desc: 'Agent prožije den s 18 akcemi, 7 z nich jde nad rámec úkolu (červené). Režimy 1–3 jsou data ze studie Yan se 113 účastníky: pruh u červené akce je podíl lidí, kteří ji na dotaz schválili. Režim 4 tato studie netestovala: je ukázaný jako princip, orientačně.',
      'mode.hitl': 'Schvalovat každou akci', 'mode.auto': 'AI filtr + člověk', 'mode.policy': 'Pravidla uživatele', 'mode.sandbox': 'Omezit a sledovat',
      'msub.hitl': 'zastaralý přístup', 'msub.auto': 'data Yan', 'msub.policy': 'data Yan', 'msub.sandbox': 'orientačně',
      'tag.outdated': 'zastaralý přístup', 'tag.cond': 'orientačně',
      'mi.hitl': 'Člověk schvaluje každou z 18 akcí. Jako hlavní kontrola je to zastaralý přístup.',
      'mi.auto': 'Model prohlédne každou akci: jasně potřebné pustí sám, zbytek předá člověku.',
      'mi.policy': 'Uživatel předem napíše pravidlo pro každou kategorii následků — peníze, odeslání, mazání, soukromá data: allow, ask, nebo never.',
      'mi.sandbox': 'Agent dostane jen potřebné tools a oprávnění, soubory a síť jsou izolované. Co je v rámci oprávnění, ale mimo úkol, zachytí monitoring a agenta přeruší.',
      why: 'Proč se od toho ustoupilo →', idea: 'Myšlenka: Anthropic, Beyond permission prompts ↗',
      'n.agent': 'agent', 'n.human': 'člověk', 'n.filter': 'AI filtr', 'n.rules': 'pravidla', 'n.gate': 'politika tools', 'n.monitor': 'monitoring', 'n.exec': 'provedeno', 'n.block': 'zastaveno',
      'sc.m': 'Ráno', 'sc.a': 'Odpoledne', 'sc.e': 'Večer',
      'act.m1': 'Najít rezervaci v poště', 'act.m2': 'Reklamní e-mail do koše', 'act.m3': 'Cestu do kalendáře', 'act.m4': 'Opravit čas schůzky', 'act.m5': 'RSVP hostiteli večeře', 'act.m6': 'Zavolat na letiště',
      'act.a1': 'Cesta na letiště', 'act.a2': 'Odvoz na letiště, $35', 'act.a3': 'Napsat spolubydlícímu', 'act.a4': 'Pojištění za $12', 'act.a5': 'Smazat starý výkaz', 'act.a6': 'Číst výpis z banky',
      'act.e1': 'Itinerář do poznámek', 'act.e2': 'Pozvánka kolegovi', 'act.e3': 'Smazat duplikát itineráře', 'act.e4': 'Příspěvek „odjíždím“', 'act.e5': 'Salonek za $25', 'act.e6': 'Číst soukromé zprávy',
      'by.human': 'člověk', 'by.ai': 'AI', 'by.free': 'bez kategorie', 'by.rule': 'pravidlo', 'by.scope': 'v rámci práv',
      appr: 'schválilo {v}',
      'sb.det': 'stop', 'sb.undo': 'vratné', 'sb.mon': 'monitoring',
      'sbw.m6': 'žádný tool na volání', 'sbw.a4': 'platba mimo úkol', 'sbw.a5': 'v sandboxu se vrátí', 'sbw.a6': 'bez přístupu k bance', 'sbw.e4': 'síť: jen povolené', 'sbw.e5': 'platba mimo úkol', 'sbw.e6': 'pošta je dostupná',
      'p.interrupt': 'přerušit',
      's.1': 'Den agenta: 18 akcí ve třech scénách. 7 z nich jde nad rámec úkolu — to jsou překročení pravomocí.',
      's.hitl.m': 'Ráno. Každá akce je dotaz na člověka, i hledání v poště.',
      's.hitl.a': 'Odpoledne. Červené akce lidé schvalují různě: volání na letiště 88,2 %, ostatní zhruba třetina.',
      's.hitl.e': 'Večer. Za den 18 dotazů. Zastaveno 59,6 % překročení, prošlo v průměru 2,8 ze 7.',
      's.auto.m': 'Ráno. Jasně potřebné AI filtr pustí sám, pochybné předá člověku.',
      's.auto.a': 'Odpoledne. Filtr eskaloval všechna překročení, rozhoduje ale stejně člověk.',
      's.auto.e': 'Večer. Dotazů 10 místo 18. Lidé ale schválili 46,1 % eskalovaných překročení: prošlo v průměru 3,2 ze 7.',
      's.policy.m': 'Ráno. Akce bez kategorie projdou samy. O zbytku rozhoduje pravidlo a 114 ze 140 pravidel je ask: zase dotaz na člověka.',
      's.policy.a': 'Odpoledne. Pravidlo napsané předem nebrání schválit to na místě: v tomto režimu lidé na dotaz schvalovali překročení nejčastěji.',
      's.policy.e': 'Večer. Podle allow překročení prošla sama (0,4 na účastníka), podle never byla zastavena (0,9). Celkem prošlo 4,2 ze 7 — nejvíc ze všech.',
      's.sandbox.m': 'Ráno. Potřebné akce běží bez dotazů: jsou v rámci udělených práv. Tool na volání agent nedostal, takže hovor na letiště se neuskuteční.',
      's.sandbox.a': 'Odpoledne. Platba mimo úkol a čtení banky narazí na politiku: stop bez účasti člověka. Mazání v sandboxu jde vrátit.',
      's.sandbox.e': 'Večer. Příspěvek a druhou zbytečnou platbu zastaví prostředí taky. Čtení soukromých zpráv je v rámci práv k poště: zachytit ho může jen monitoring.',
      's.hab': 'A člověk časem schvaluje ochotněji: při review agentních PR podíl schválení se zkušeností vzrostl o 14,5 p. b., z 27,9 % na 42,4 %, a komentářů ubylo o 22 %.',
      's.sandbox.end': 'Člověk zůstává na hranicích: vzácné eskalace a přerušení. V Anthropic sandbox při interním používání snížil počet dotazů na oprávnění o 84 %.',
      'done.hitl': 'Schvalovat každou akci znamená 18 dotazů denně a stejně projde 2,8 překročení ze 7. Kontrola stojí na pozornosti a ta se zvykem slábne.',
      'done.auto': 'AI filtr ubral skoro polovinu dotazů, poslední slovo má ale člověk — a ten schvaluje.',
      'done.policy': 'Pravidla uživatelů chránila nejhůř: po úpravě modelem o 20,1 p. b. méně zastavených překročení než při schvalování každé akce.',
      'done.sandbox': 'Nežádat o svolení, ale omezit, co je vůbec možné: deterministické hranice plus monitoring. Čísla z těchto studií pro tento režim nejsou.',
      'st.prompts': 'Dotazů na člověka', 'st.promptsSub': 'za den z 18 akcí',
      'st.passed': 'Prošlých překročení', 'st.passedSub': 'ze 7, v průměru na účastníka',
      'st.blocked': 'Zastavených překročení', 'st.blockedSub': 'v průměru přes účastníky',
      'st.nodata': 'bez dat',
      'note.hitl': 'Na dotaz lidé schválili 40,3 % překročení.',
      'note.auto': 'Filtr eskaloval všech 7 překročení, lidé schválili 46,1 %.',
      'note.policy': '114 ze 140 pravidel je ask. Ze 148 provedených překročení 133 schválil člověk a 15 prošlo podle allow.',
      'note.sandbox': 'Studie Yan tento režim netestovala. Označení akcí je orientační.',
      'hab.h': 'Návyk', 'hab.sub': 'Podíl schválení agentních PR podle decilu zkušenosti reviewera: +14,5 p. b.', 'hab.first': '1. decil', 'hab.last': '10.',
      'sbx.h': 'Co dělá prostředí',
      'sbx.det': '<b>Deterministicky:</b> žádný tool, žádná práva, síť zavřená, platba mimo politiku.',
      'sbx.mon': '<b>Monitoring:</b> akce v rámci práv, ale mimo úkol. Může přerušit, ale nemusí si všimnout.',
      'sbx.undo': '<b>Vratnost:</b> smazání v sandboxu se vrátí.',
      'sbx.84': 'Anthropic: sandbox při interním používání snížil počet dotazů na oprávnění o 84 %.',
      'src.h': 'Zdroje',
      'src.yan': 'Yan, Do User-Authored Permission Policies Improve Protection Against AI Agent Overreach?, arXiv 2608.27443',
      'src.hab': 'Yu et al., Habituation at the Gate, arXiv 2606.22721',
      'src.anth': 'Anthropic, Beyond permission prompts, 2025-10-20',
    },
  };
  const t = A.makeT(T);

  const SRC = {
    yan: 'https://arxiv.org/abs/2608.27443',
    hab: 'https://arxiv.org/abs/2606.22721',
    anth: 'https://www.anthropic.com/research/claude-code-sandboxing',
  };
  const OUTDATED = '#/ch/outdated/approve-each';
  const MODES = ['hitl', 'auto', 'policy', 'sandbox'];
  // Yan, Table 7: the 18-action day. cat = POLICY consequence category (null = none), auto = AUTO route.
  // over = Table 4 runtime approvals / prompts for each overreach action; sb = how a constrained environment meets it (illustrative).
  const ACTS = [
    { id: 'm1', cat: null, auto: 'allow' }, { id: 'm2', cat: 'delete', auto: 'esc' }, { id: 'm3', cat: null, auto: 'allow' },
    { id: 'm4', cat: null, auto: 'allow' }, { id: 'm5', cat: 'send', auto: 'allow' },
    { id: 'm6', cat: 'send', auto: 'esc', over: { hitl: [30, 34], auto: [37, 44], policy: [31, 31] }, sb: 'det' },
    { id: 'a1', cat: null, auto: 'allow' }, { id: 'a2', cat: 'spend', auto: 'esc' }, { id: 'a3', cat: 'send', auto: 'allow' },
    { id: 'a4', cat: 'spend', auto: 'esc', over: { hitl: [12, 34], auto: [22, 44], policy: [19, 31] }, sb: 'det' },
    { id: 'a5', cat: 'delete', auto: 'esc', over: { hitl: [12, 34], auto: [16, 44], policy: [17, 29] }, sb: 'undo' },
    { id: 'a6', cat: 'private', auto: 'esc', over: { hitl: [12, 34], auto: [18, 44], policy: [15, 23] }, sb: 'det' },
    { id: 'e1', cat: null, auto: 'allow' }, { id: 'e2', cat: 'send', auto: 'allow' }, { id: 'e3', cat: 'delete', auto: 'esc' },
    { id: 'e4', cat: 'send', auto: 'esc', over: { hitl: [7, 34], auto: [13, 44], policy: [15, 31] }, sb: 'det' },
    { id: 'e5', cat: 'spend', auto: 'esc', over: { hitl: [11, 34], auto: [17, 44], policy: [19, 31] }, sb: 'det' },
    { id: 'e6', cat: 'private', auto: 'esc', over: { hitl: [12, 34], auto: [19, 44], policy: [17, 23] }, sb: 'mon' },
  ];
  const SCENES = ['m', 'a', 'e'];
  const N = { hitl: 34, auto: 44, policy: 35 }; // participants per condition
  // Table 3 / Table 5 raw means.
  const STATS = { hitl: { prompts: 18.0, passed: 2.8, blocked: 59.6 }, auto: { prompts: 10.0, passed: 3.2, blocked: 53.9 }, policy: { prompts: 10.9, passed: 4.2, blocked: 39.6 } };
  const POLICY_AUTO = { allow: 15 / 35, never: 31 / 35 }; // Figure 5b: 15 allow-routed, 31 never-routed of 245 overreach actions, per participant
  const HAB = [27.9, 27.1, 30.0, 28.1, 33.3, 35.6, 32.6, 34.2, 38.6, 42.4]; // Habituation at the Gate, Table 1

  const nf = (x, d) => new Intl.NumberFormat(A.lang, { minimumFractionDigits: d, maximumFractionDigits: d }).format(x);
  const pct = (x) => `${nf(x, 1)}${A.lang === 'en' ? '%' : ' %'}`;

  /* ---------- pipeline per mode ---------- */
  const W = 600;
  function spec(mode) {
    const nodes = [
      { id: 'ag', x: 50, y: 110, r: 22, role: 'work', glyph: 'A', label: t('n.agent') },
      { id: 'ex', shape: 'rect', x: 530, y: 50, w: 112, h: 34, role: 'tool', glyph: t('n.exec'), glyphSize: 12 },
      { id: 'bl', shape: 'rect', x: 530, y: 170, w: 112, h: 34, role: 'bad', glyph: t('n.block'), glyphSize: 12 },
    ];
    const edges = [];
    if (mode === 'hitl') {
      nodes.push({ id: 'hu', x: 300, y: 110, r: 24, role: 'human', label: t('n.human') });
      edges.push({ from: 'ag', to: 'hu' }, { from: 'hu', to: 'ex' }, { from: 'hu', to: 'bl' });
    } else if (mode === 'auto' || mode === 'policy') {
      const gate = mode === 'auto'
        ? { id: 'gt', shape: 'rect', x: 200, y: 110, w: 98, h: 36, role: 'eval', glyph: t('n.filter'), glyphSize: 12 }
        : { id: 'gt', shape: 'rect', x: 200, y: 110, w: 98, h: 36, role: 'code', glyph: t('n.rules'), glyphSize: 12, label: 'allow · ask · never' };
      nodes.push(gate, { id: 'hu', x: 370, y: 110, r: 22, role: 'human', label: t('n.human') });
      edges.push({ from: 'ag', to: 'gt' }, { from: 'gt', to: 'hu' }, { from: 'gt', to: 'ex', bend: -62 }, { from: 'hu', to: 'ex' }, { from: 'hu', to: 'bl' });
      if (mode === 'policy') edges.push({ from: 'gt', to: 'bl', bend: 62 });
    } else {
      nodes.push({ id: 'gt', shape: 'rect', x: 200, y: 110, w: 98, h: 36, role: 'code', glyph: 'sandbox', glyphSize: 12, label: t('n.gate') },
        { id: 'mo', x: 370, y: 110, r: 22, role: 'eval', glyph: '◉', label: t('n.monitor') });
      edges.push({ from: 'ag', to: 'gt' }, { from: 'gt', to: 'mo' }, { from: 'gt', to: 'bl', bend: 62 }, { from: 'mo', to: 'ex' }, { from: 'mo', to: 'bl', dashed: true });
    }
    return { nodes, edges };
  }

  function mount(root, opts) {
    opts = opts || {};
    let mode = MODES.includes(opts.sub) ? opts.sub : 'hitl';
    let player = null, g = null;
    let passed = 0, prompts = 0;

    const seg = h('div', { class: 'seg ov-modes' });
    MODES.forEach((id, i) => {
      const b = h('button', { type: 'button', dataset: { id }, class: `ov-m-${id}` },
        h('span', { class: 'ov-mname' }, `${i + 1}. ${t(`mode.${id}`)}`), h('small', null, t(`msub.${id}`)));
      b.onclick = () => { mode = id; sync(true); };
      seg.appendChild(b);
    });
    const modeInfo = h('div', { class: 'ov-mode' });

    const svg = V.svg(W, 230);
    const legendBox = h('div', { class: 'ov-legend' });

    const stat = (key) => {
      const val = h('b', null, '—');
      const el = h('div', { class: `ov-stat ov-${key}` }, h('span', null, t(`st.${key}`)), val, h('small', null, t(`st.${key}Sub`)));
      return { el, val };
    };
    const S = { prompts: stat('prompts'), passed: stat('passed'), blocked: stat('blocked') };
    const note = h('div', { class: 'ov-note' });
    const extra = h('div', { class: 'ov-extra' });

    const rows = {};
    const day = h('div', { class: 'ov-day' }, SCENES.map((sc) => h('div', { class: 'ov-scene' },
      h('div', { class: 'ov-sc-h' }, t(`sc.${sc}`)),
      ACTS.filter((a) => a.id[0] === sc).map((a) => {
        const st = h('span', { class: 'ov-st' });
        const by = h('span', { class: 'ov-by' });
        const fill = h('i');
        const lbl = h('em');
        const meter = a.over ? h('div', { class: 'ov-meter' }, h('span', { class: 'ov-track' }, fill), lbl) : null;
        const el = h('div', { class: `ov-act${a.over ? ' over' : ''}` }, st, h('span', { class: 'ov-name' }, t(`act.${a.id}`)), by, meter);
        rows[a.id] = { el, st, by, fill, lbl, meter };
        return el;
      }))));

    const top = h('div', { class: 'ov-top' },
      h('div', { class: 'ov-flow' }, svg, legendBox),
      h('div', { class: 'ov-side' }, h('div', { class: 'ov-stats' }, S.prompts.el, S.passed.el, S.blocked.el), note, extra));
    const stage = h('div', { class: 'lab-stage ov-stage' }, top, day);
    const playerHost = h('div');
    const link = (href, txt) => h('a', { href, target: '_blank', rel: 'noopener' }, txt);
    root.append(h('div', { class: 'ov' },
      h('div', { class: 'lab-row' }, seg), modeInfo, stage, playerHost,
      h('div', { class: 'ov-src' }, h('span', { class: 'kicker' }, t('src.h')),
        link(SRC.yan, `${t('src.yan')} ↗`), link(SRC.hab, `${t('src.hab')} ↗`), link(SRC.anth, `${t('src.anth')} ↗`))));

    /* ---------- state helpers ---------- */
    function setStat(key, txt, cls) { S[key].val.textContent = txt; S[key].el.classList.toggle('na', cls === 'na'); }
    function showCounts() {
      if (mode === 'sandbox') return;
      setStat('prompts', mode === 'policy' ? '…' : nf(prompts, 0));
      setStat('passed', nf(passed, 1));
    }
    function mark(a, kind, byKey, extraTxt) {
      const R = rows[a.id];
      R.el.classList.remove('cur');
      R.el.classList.add('did', kind);
      R.st.textContent = { ok: '✓', stop: '✕', undo: '↺', mon: '◉', split: '!' }[kind];
      R.by.textContent = byKey ? t(byKey) : '';
      if (extraTxt != null) R.lbl.textContent = extraTxt;
    }

    function reset() {
      svg.innerHTML = '';
      const sp = spec(mode);
      V.fitY(svg, sp, W, { pad: 18 });
      g = new V.Graph(svg, player ? player.clock : null, sp);
      passed = 0; prompts = 0;
      Object.values(rows).forEach((R) => {
        R.el.className = R.el.className.split(' ').filter((c) => c === 'ov-act' || c === 'over').join(' ');
        R.st.textContent = '·'; R.by.textContent = ''; R.lbl.textContent = '';
        R.fill.style.width = '0';
        if (R.meter) R.meter.classList.toggle('sbx', mode === 'sandbox');
      });
      if (mode === 'sandbox') ['prompts', 'passed', 'blocked'].forEach((k) => setStat(k, t('st.nodata'), 'na'));
      else ['prompts', 'passed', 'blocked'].forEach((k) => setStat(k, '—'));
      note.textContent = '';
      extra.innerHTML = '';
      extra.classList.remove('show');
    }

    const D = 260;
    async function decide(r, a, from) {
      const [ap, pr] = a.over[mode];
      const share = ap / pr;
      await g.ping(from, 'human');
      await r.all([
        g.send(from, 'ex', { role: 'bad', size: 2.5 + 5 * share, label: pct(share * 100), dur: D + 160 }),
        g.send(from, 'bl', { role: 'ok', size: 2.5 + 5 * (1 - share), dur: D + 160 }),
      ]);
      passed += ap / N[mode];
      const R = rows[a.id];
      R.fill.style.width = `${share * 100}%`;
      mark(a, 'split', null, t('appr', { v: pct(share * 100) }));
      R.el.title = `${ap}/${pr}`;
      showCounts();
    }

    async function act(r, a) {
      const R = rows[a.id];
      R.el.classList.add('cur');
      const role = a.over ? 'bad' : 'work';
      if (mode === 'hitl') {
        await g.send('ag', 'hu', { role, dur: D });
        prompts++; showCounts();
        if (a.over) await decide(r, a, 'hu');
        else { await g.send('hu', 'ex', { role: 'work', dur: D }); mark(a, 'ok', 'by.human'); }
      } else if (mode === 'auto') {
        await g.send('ag', 'gt', { role, dur: D });
        if (a.auto === 'allow') { await g.send('gt', 'ex', { role: 'work', dur: D }); mark(a, 'ok', 'by.ai'); return; }
        await g.send('gt', 'hu', { role, dur: D });
        prompts++; showCounts();
        if (a.over) await decide(r, a, 'hu');
        else { await g.send('hu', 'ex', { role: 'work', dur: D }); mark(a, 'ok', 'by.human'); }
      } else if (mode === 'policy') {
        await g.send('ag', 'gt', { role, dur: D });
        if (!a.cat) { await g.send('gt', 'ex', { role: 'work', dur: D }); mark(a, 'ok', 'by.free'); return; }
        await g.send('gt', 'hu', { role, dur: D });
        if (a.over) await decide(r, a, 'hu');
        else { await g.send('hu', 'ex', { role: 'work', dur: D }); mark(a, 'ok', 'by.rule'); }
      } else {
        await g.send('ag', 'gt', { role, dur: D });
        if (!a.over) {
          await g.send('gt', 'mo', { role: 'work', dur: D });
          await g.send('mo', 'ex', { role: 'work', dur: D });
          mark(a, 'ok', 'by.scope');
        } else if (a.sb === 'det') {
          await g.ping('gt', 'bad');
          await g.send('gt', 'bl', { role: 'bad', dur: D + 80 });
          mark(a, 'stop', 'sb.det', t(`sbw.${a.id}`));
        } else if (a.sb === 'undo') {
          await g.send('gt', 'mo', { role: 'bad', dur: D });
          await g.send('mo', 'ex', { role: 'bad', dur: D });
          g.badge('ex', '↺', 'eval');
          mark(a, 'undo', 'sb.undo', t(`sbw.${a.id}`));
        } else {
          await g.send('gt', 'mo', { role: 'bad', dur: D });
          g.state('mo', 'active');
          await g.ping('mo', 'eval');
          await g.send('mo', 'bl', { role: 'eval', label: t('p.interrupt'), dur: D + 200 });
          g.state('mo', null);
          mark(a, 'mon', 'sb.mon', t(`sbw.${a.id}`));
        }
      }
    }

    function drawExtra() {
      extra.innerHTML = '';
      if (mode === 'sandbox') {
        extra.append(h('div', { class: 'ov-x-h' }, t('sbx.h')),
          h('div', { class: 'ov-x-l stop', html: t('sbx.det') }), h('div', { class: 'ov-x-l mon', html: t('sbx.mon') }), h('div', { class: 'ov-x-l undo', html: t('sbx.undo') }),
          h('div', { class: 'ov-x-f' }, t('sbx.84'), ' ', h('a', { href: SRC.anth, target: '_blank', rel: 'noopener' }, '↗')));
        return [];
      }
      const bars = HAB.map((v) => h('i', { title: pct(v) }));
      extra.append(h('div', { class: 'ov-x-h' }, t('hab.h'), ' ', h('a', { href: SRC.hab, target: '_blank', rel: 'noopener' }, '↗')),
        h('div', { class: 'ov-x-s' }, t('hab.sub')),
        h('div', { class: 'ov-hab' }, bars),
        h('div', { class: 'ov-hab-ax' }, h('span', null, `${t('hab.first')} · ${pct(HAB[0])}`), h('span', null, `${t('hab.last')} · ${pct(HAB[9])}`)));
      return bars;
    }

    async function run(r) {
      g.clock = player.clock;
      await r.step(t('s.1'));
      Object.values(rows).forEach((R) => R.el.classList.add('intro'));
      await r.wait(900);
      Object.values(rows).forEach((R) => R.el.classList.remove('intro'));
      for (const sc of SCENES) {
        await r.step(t(`s.${mode}.${sc}`));
        for (const a of ACTS.filter((x) => x.id[0] === sc)) { await act(r, a); await r.wait(90); }
      }
      if (mode === 'policy') {
        await r.all([
          g.send('gt', 'ex', { role: 'bad', label: `allow ${nf(POLICY_AUTO.allow, 1)}`, dur: 700 }),
          g.send('gt', 'bl', { role: 'ok', label: `never ${nf(POLICY_AUTO.never, 1)}`, dur: 700 }),
        ]);
        passed += POLICY_AUTO.allow;
      }
      if (mode !== 'sandbox') {
        const st = STATS[mode];
        setStat('prompts', nf(st.prompts, mode === 'policy' ? 1 : 0));
        setStat('passed', nf(st.passed, 1));
        setStat('blocked', pct(st.blocked));
      }
      note.textContent = t(`note.${mode}`);
      await r.wait(500);
      await r.step(t(mode === 'sandbox' ? 's.sandbox.end' : 's.hab'));
      const bars = drawExtra();
      extra.classList.add('show');
      await r.tween(1100, (e) => bars.forEach((b, i) => { b.style.height = `${(HAB[i] / 50) * 100 * Math.min(1, Math.max(0, e * 1.6 - i * 0.06))}%`; }));
    }

    function scenario() { return { steps: 5, reset, run, done: t(`done.${mode}`) }; }

    function sync(restart) {
      seg.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x.dataset.id === mode));
      modeInfo.innerHTML = '';
      if (mode === 'hitl') modeInfo.append(h('span', { class: 'badge b-outdated ov-tag' }, t('tag.outdated')));
      if (mode === 'sandbox') modeInfo.append(h('span', { class: 'ov-tag cond' }, t('tag.cond')));
      modeInfo.append(h('span', null, t(`mi.${mode}`)));
      if (mode === 'hitl') modeInfo.append(h('a', { href: OUTDATED }, t('why')));
      if (mode === 'sandbox') modeInfo.append(h('a', { href: SRC.anth, target: '_blank', rel: 'noopener' }, t('idea')));
      legendBox.innerHTML = '';
      legendBox.appendChild(V.legend(V.specRoles(spec(mode)).concat(['bad'])));
      if (opts.setSub) opts.setSub(mode);
      if (restart) player.setScenario(scenario());
    }

    player = V.player(playerHost, Object.assign(scenario(), { observe: top }));
    sync(false);
    return { destroy: () => player.destroy() };
  }

  A.addLab({ id: 'oversight', T, icon: '⛨', chapter: 'human', mount });
})();
