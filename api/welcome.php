<?php
/* Apricota: «Welcome to the team» email, sent ONCE to a new account right after it is confirmed (Armen 2026-12-13).
   The address and name are never taken from the request: they come from the Supabase session.
   Only accounts created in the last 3 days get it, and each account only once (marker file outside the web folder). */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
function out($ok, $code = 200, $why = '') { http_response_code($code); echo json_encode(['ok' => $ok, 'why' => $why]); exit; }

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') out(false, 405);
$j = json_decode(file_get_contents('php://input', false, null, 0, 4096) ?: '', true);
if (!is_array($j)) $j = [];

$auth = $_SERVER['HTTP_AUTHORIZATION'] ?? ($_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '');
if (!preg_match('/^Bearer\s+([A-Za-z0-9._-]{20,4096})$/', $auth, $m)) out(false, 401, 'signin');
$SB = 'https://oddqwjvqqvoeqdrnasqc.supabase.co';
$KEY = 'sb_publishable_ZVvJKCJXM5ylUlICX-57vw__ZZqQul0';   // public key, already in index.html
$ch = curl_init($SB . '/auth/v1/user');
curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 10,
  CURLOPT_HTTPHEADER => ['apikey: ' . $KEY, 'Authorization: Bearer ' . $m[1]]]);
$u = json_decode(curl_exec($ch) ?: '', true); $code = curl_getinfo($ch, CURLINFO_HTTP_CODE); curl_close($ch);
$to = filter_var($u['email'] ?? '', FILTER_VALIDATE_EMAIL);
$uid = preg_replace('/[^a-f0-9-]/', '', (string)($u['id'] ?? ''));
if ($code !== 200 || !$to || !$uid) out(false, 401, 'signin');
$created = strtotime((string)($u['created_at'] ?? '')) ?: 0;
if ($created < time() - 3 * 86400) out(true, 200, 'old');            // only new accounts

$dir = dirname(__DIR__, 2) . '/apricota-data';
if (!is_dir($dir)) @mkdir($dir, 0700, true);
$mk = $dir . '/welcome_' . md5($uid) . '.txt';
if (is_file($mk)) out(true, 200, 'sent');                             // once per account
@file_put_contents($mk, date('c'), LOCK_EX);

$cfg = ['from' => 'hello@apricota.am'];
if (is_file($dir . '/config.php')) { $c = include $dir . '/config.php'; if (is_array($c) && !empty($c['from'])) $cfg['from'] = $c['from']; }

$md = $u['user_metadata'] ?? [];
$first = trim(preg_split('/\s+/', trim((string)($md['name'] ?? '')))[0] ?? '');
$first = htmlspecialchars(mb_substr($first, 0, 40), ENT_QUOTES, 'UTF-8');
$lang = in_array($j['lang'] ?? '', ['hy', 'ru', 'es'], true) ? $j['lang'] : 'en';
$L = [
  'en' => ['Welcome', 'Congratulations', 'Your account is confirmed — you are now a member of the Apricota team!',
           'On your personal page you can follow your weight and goal, water, meals and medicines, rate our dishes and add your family.',
           'Open my page', 'Questions? Call (515) 522-5555 or reply to this email.', 'Welcome to Apricota · your account is confirmed', '📇 Save Apricota to your contacts', 'so our delivery texts from (888) 528-1312 reach you'],
  'hy' => ['Բարի գալուստ', 'Շնորհավորում ենք', 'Ձեր հաշիվը հաստատված է․ դուք այժմ Apricota-ի թիմի անդամ եք։',
           'Ձեր անձնական էջում կարող եք հետևել քաշին և նպատակին, ջրին, սնունդին և դեղերին, գնահատել մեր ուտեստները և ավելացնել ընտանիքի անդամներին։',
           'Բացել իմ էջը', 'Հարցեր ունե՞ք․ զանգահարեք (515) 522-5555 կամ պատասխանեք այս նամակին։', 'Բարի գալուստ Apricota · ձեր հաշիվը հաստատված է', '📇 Պահպանեք Apricota-ն ձեր կոնտակտներում', 'որպեսզի (888) 528-1312 համարից առաքման նամակները հասնեն ձեզ'],
  'ru' => ['Добро пожаловать', 'Поздравляем', 'Ваш аккаунт подтверждён — теперь вы в команде Apricota!',
           'На своей странице вы можете следить за весом и целью, водой, питанием и лекарствами, оценивать наши блюда и добавлять семью.',
           'Открыть мою страницу', 'Вопросы? Звоните (515) 522-5555 или ответьте на это письмо.', 'Добро пожаловать в Apricota · аккаунт подтверждён', '📇 Сохраните Apricota в контактах', 'чтобы SMS о доставке с номера (888) 528-1312 доходили до вас'],
  'es' => ['Bienvenida', 'Felicidades', 'Tu cuenta está confirmada: ¡ya eres parte del equipo de Apricota!',
           'En tu página personal puedes seguir tu peso y meta, agua, comidas y medicinas, calificar nuestros platos y agregar a tu familia.',
           'Abrir mi página', '¿Preguntas? Llama al (515) 522-5555 o responde a este correo.', 'Bienvenida a Apricota · tu cuenta está confirmada', '📇 Guarda Apricota en tus contactos', 'para que te lleguen los mensajes de entrega del (888) 528-1312'],
][$lang];

$html = '<!doctype html><html lang="' . $lang . '"><body style="margin:0;background:#FBF7F2;font-family:Helvetica,Arial,sans-serif">'
 . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FBF7F2;padding:28px 12px"><tr><td align="center">'
 . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:460px;background:#ffffff;border-radius:20px;overflow:hidden">'
 . '<tr><td bgcolor="#FDF3EC" style="background:#FDF3EC;background-image:linear-gradient(120deg,#E3F4F0 0%,#FDF3EC 55%,#FFE3D3 100%);padding:26px 28px 22px;text-align:center;border-bottom:3px solid #FFC4A8">'
 . '<img src="https://apricota.am/email-logo.png" width="190" height="63" alt="Apricota" style="display:block;margin:0 auto;border:0">'
 . '<div style="margin-top:14px;font-size:12px;letter-spacing:3px;color:#1F8075;font-weight:700;text-transform:uppercase">' . $L[0] . '</div></td></tr>'
 . '<tr><td style="padding:28px 28px 8px;text-align:center">'
 . '<div style="font-size:40px;line-height:1">🎉</div>'
 . '<h1 style="margin:12px 0 10px;font:800 24px Georgia,serif;color:#1D3B37">' . $L[1] . ($first !== '' ? ', ' . $first : '') . '!</h1>'
 . '<p style="margin:0 0 14px;color:#1D3B37;font-size:16px;line-height:1.5;font-weight:700">' . $L[2] . '</p>'
 . '<p style="margin:0 0 22px;color:#5B6E6A;font-size:14px;line-height:1.55">' . $L[3] . '</p>'
 . '<a href="https://apricota.am/#my-apri" style="display:inline-block;background:#1F8075;color:#ffffff;text-decoration:none;font-weight:800;font-size:16px;border-radius:999px;padding:14px 30px">' . $L[4] . '</a>'
 . '<p style="margin:18px 0 0;font-size:14px;line-height:1.5"><a href="https://apricota.am/apricota-' . ($lang === 'hy' ? 'hy' : 'en') . '.vcf?v=2" style="color:#1F8075;font-weight:800">' . $L[7] . '</a><br><span style="color:#5B6E6A;font-size:13px">' . $L[8] . '</span></p>'
 . '</td></tr>'
 . '<tr><td style="padding:22px 28px 24px;color:#5B6E6A;font-size:13px;line-height:1.5;text-align:center;border-top:1px solid #F0EAE1">' . $L[5]
 . '<br>Apricota · Glendale, California · <a href="https://apricota.am" style="color:#1F8075">apricota.am</a></td></tr>'
 . '</table></td></tr></table></body></html>';

$from = preg_replace('/[\r\n]+/', '', $cfg['from']);
$headers = "From: Apricota <$from>\r\nReply-To: $from\r\nMIME-Version: 1.0\r\nContent-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: 8bit";
$ok = @mail($to, '=?UTF-8?B?' . base64_encode($L[6]) . '?=', $html, $headers, '-f' . $from);
@file_put_contents($dir . '/welcome.jsonl', json_encode(['at' => date('c'), 'to' => $to, 'lang' => $lang, 'ok' => $ok]) . "\n", FILE_APPEND | LOCK_EX);
if (!$ok) { @unlink($mk); out(false, 500, 'mail'); }
echo json_encode(['ok' => true, 'to' => $to]);
