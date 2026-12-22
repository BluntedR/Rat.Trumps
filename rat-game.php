<?php
declare(strict_types=1);
// Rat Trumps 1.0: same-origin two-player API. The server alone owns the deck,
// hidden magic, random decisions, turn order, and all comparisons.
const RT_TTL = 7200;
const RT_ONLINE = 15;
const RT_MAX = 60;
const RT_SPELLS = ['BloodMoon','Foresight','DoubleDown','Pickpocket','Sabotage','Reinforcements','RoyalChallenge'];
const RT_GODS = ['Lunaris','Thanek','Verminus'];

function rt_stats(): array {
    static $stats = null;
    if ($stats === null) $stats = require __DIR__.'/rat-stats.php';
    return $stats;
}
function rt_rand(array $a) { return $a[random_int(0,count($a)-1)]; }
function rt_shuffle(array $a): array {
    for ($i=count($a)-1;$i>0;$i--) {
        $j=random_int(0,$i); [$a[$i],$a[$j]]=[$a[$j],$a[$i]];
    }
    return $a;
}
function rt_begin(array &$s, ?string $god): void {
    $forced=$god==='Verminus'?random_int(0,5):-1;
    $s=array_replace($s,['phase'=>$forced>=0?'forced':'choose','used'=>[false,false],
        'god'=>$god,'forced'=>$forced,'selected'=>$forced,'blocked'=>-1,'low'=>$god==='Lunaris',
        'double'=>$god==='Thanek'&&min(count($s['decks'][0]),count($s['decks'][1]))>=2,
        'royal'=>-1,'winner'=>null,'casts'=>[],'outcome'=>null,'fin'=>false,'finalWinner'=>null]);
}
function rt_game(): array {
    $rats=rt_shuffle(array_keys(rt_stats())); $magic=rt_shuffle(RT_SPELLS);
    $s=['matchId'=>bin2hex(random_bytes(16)),'decks'=>[array_slice($rats,0,16),array_slice($rats,16)],'hands'=>[array_slice($magic,0,3),array_slice($magic,3,3)],
        'recharge'=>[['chunks'=>0,'started'=>null],['chunks'=>0,'started'=>null]],'pot'=>[],
        'turn'=>random_int(0,1),'round'=>1,'last'=>null,'override'=>null];
    rt_begin($s,null);return $s;
}
function rt_next(array $s): int {return $s['royal']>=0?$s['royal']:($s['winner']??$s['turn']);}
function rt_plan(array $s): array {
    $stake=$s['double']?2:1;$before=[count($s['decks'][0]),count($s['decks'][1])];
    $counts=[$before[0]-$stake,$before[1]-$stake];$total=$stake*2+count($s['pot']);
    $target=$s['winner'];$pot=$total;
    if($target!==null){$counts[$target]+=$total;$pot=0;}
    $fin=in_array(0,$counts,true);
    if($fin&&$target===null){
        for($p=0;$p<2;$p++)if($counts[$p]>0){$target=$p;$counts[$p]+=$pot;$pot=0;break;}
    }
    return ['stake'=>$stake,'total'=>$total,'target'=>$target,'counts'=>$counts,'pot'=>$pot,'fin'=>$fin,
        'finalWinner'=>$fin?($target??-1):null,'deltas'=>[$counts[0]-$before[0],$counts[1]-$before[1]]];
}
function rt_can(array $s,int $p,?string $k): bool {
    if($k===null||!in_array($k,$s['hands'][$p],true)||$s['fin']||$s['used'][$p])return false;
    $early=$s['phase']==='choose';$before=$early||$s['phase']==='forced';
    $enough=min(count($s['decks'][0]),count($s['decks'][1]))>=2;
    switch($k){
        case 'Foresight':return $early&&$s['turn']===$p&&$s['forced']<0;
        case 'BloodMoon':return !$s['low']&&$before;
        case 'Reinforcements':return count($s['decks'][$p])>1&&$before;
        case 'Pickpocket':return count($s['decks'][1-$p])>($s['double']?2:1)&&$before;
        case 'Sabotage':return $s['forced']<0&&$s['blocked']<0&&$s['phase']==='reaction'&&$p!==$s['turn'];
        case 'DoubleDown':return !$s['double']&&$enough&&in_array($s['phase'],['forced','reaction'],true)&&$s['selected']>=0;
        case 'RoyalChallenge':return $s['phase']==='result'&&$s['royal']<0&&rt_next($s)!==$p&&!rt_plan($s)['fin'];
    }
    return false;
}
function rt_cast(array &$s,int $p,string $k): array {
    $i=array_search($k,$s['hands'][$p],true);$s['hands'][$p][$i]=null;
    $s['used'][$p]=true;$s['casts'][]=['p'=>$p,'k'=>$k];
    if(!array_filter($s['hands'][$p]))$s['recharge'][$p]=['chunks'=>0,'started'=>$s['round']];
    $event=['p'=>$p,'k'=>$k,'slot'=>$i];
    switch($k){
        case 'BloodMoon':$s['low']=true;break;
        case 'DoubleDown':$s['double']=true;break;
        case 'Pickpocket':
            $safe=$s['double']?2:1;$i=random_int($safe,count($s['decks'][1-$p])-1);
            $stolen=array_splice($s['decks'][1-$p],$i,1)[0];$s['decks'][$p][]=$stolen;$event['stolen']=$stolen;break;
        case 'RoyalChallenge':$s['royal']=$p;break;
        case 'Reinforcements':$top=array_shift($s['decks'][$p]);$s['decks'][$p][]=$top;break;
        case 'Foresight':$event['peek']=$s['decks'][1-$p][0];break;
        case 'Sabotage':$s['blocked']=$s['selected'];$s['selected']=-1;$s['phase']='choose';break;
    }
    return $event;
}
function rt_value(int $n): int{return $n===69?138:$n;}
function rt_resolve(array &$s): void {
    $stats=rt_stats();$a=$stats[$s['decks'][0][0]][$s['selected']];$b=$stats[$s['decks'][1][0]][$s['selected']];
    $diff=$a===69||$b===69?rt_value($a)-rt_value($b):($a-$b)*($s['low']?-1:1);
    $s['winner']=$diff===0?null:($diff>0?0:1);$s['outcome']=['base'=>[$a,$b],'values'=>[rt_value($a),rt_value($b)]];
    $s['phase']='result';
}
function rt_collect(array &$s): void {
    $plan=rt_plan($s);$record=['outcome'=>$s['outcome'],'selected'=>$s['selected'],'winner'=>$s['winner'],'plan'=>$plan,'portraits'=>[$s['decks'][0][0],$s['decks'][1][0]]];
    $stakes=array_merge(array_splice($s['decks'][0],0,$plan['stake']),array_splice($s['decks'][1],0,$plan['stake']));
    if($plan['target']===null)$s['pot']=array_merge($s['pot'],$stakes);
    else {$s['decks'][$plan['target']]=array_merge($s['decks'][$plan['target']],rt_shuffle(array_merge($stakes,$s['pot'])));$s['pot']=[];}
    $s['turn']=rt_next($s);$s['override']=$s['royal']>=0?$s['royal']:null;$s['last']=$record;
    if($plan['fin']){$s['fin']=true;$s['phase']='end';$s['finalWinner']=$plan['finalWinner'];return;}
    for($p=0;$p<2;$p++){
        $r=&$s['recharge'][$p];
        if($r['started']!==null&&!array_filter($s['hands'][$p])&&$s['round']>$r['started']){
            $r['chunks']++;
            if($r['chunks']===3){$s['hands'][$p][2]=rt_rand(RT_SPELLS);$r['started']=null;}
        }
        unset($r);
    }
    $s['round']++;rt_begin($s,($s['round']-1)%5===0?rt_rand(RT_GODS):null);
}
// Only a player's own top rat, their magic, and public information cross the wire.
function rt_view(array $s,int $p): array {
    $v=$s;$v['decks']=[array_fill(0,count($s['decks'][0]),null),array_fill(0,count($s['decks'][1]),null)];
    if($s['decks'][$p])$v['decks'][$p][0]=$s['decks'][$p][0];
    if($s['phase']==='result'&&$s['decks'][1-$p])$v['decks'][1-$p][0]=$s['decks'][1-$p][0];
    $v['pot']=array_fill(0,count($s['pot']),null);
    $v['hands'][1-$p]=array_map(fn($k)=>$k===null?null:true,$s['hands'][1-$p]);
    $v['allowed']=array_values(array_filter($s['hands'][$p],fn($k)=>rt_can($s,$p,$k)));
    return $v;
}
function rt_player(int $now): array {return ['token'=>bin2hex(random_bytes(24)),'seen'=>$now,'ready'=>false];}
function rt_online(?array $p,int $now): bool{return $p!==null&&$now-$p['seen']<=RT_ONLINE*1000;}
function rt_both(array $r,int $now): bool{return rt_online($r['players'][0],$now)&&rt_online($r['players'][1],$now);}
function rt_available(array $s): bool {
    for($p=0;$p<2;$p++)foreach($s['hands'][$p] as $k)if(rt_can($s,$p,$k))return true;
    return false;
}
function rt_duration(array $s): int {
    switch($s['phase']){
        case 'choose':return 45000;
        case 'forced':return 6000;
        case 'reaction':return rt_available($s)?7000:900;
        case 'result':return rt_available($s)?6000:2200;
        default:return 0;
    }
}
function rt_gate(array &$r,string $kind,?array $before,array $event=[]): void {
    $r['rev']++;$r['gate']=['id'=>$r['rev'],'kind'=>$kind,'before'=>$before,'details'=>$event,'ack'=>[false,false]];
    $r['remaining']=rt_duration($r['game']);$r['duration']=$r['remaining'];
}
function rt_phase(array &$r): void {
    $r['rev']++;$r['remaining']=rt_duration($r['game']);$r['duration']=$r['remaining'];
}
// A gate suspends every timer until both actual clients acknowledge their animation.
function rt_tick(array &$r,int $now): void {
    $elapsed=max(0,$now-$r['tick']);$r['tick']=$now;
    if($r['left']||!$r['game']||$r['gate']||$r['game']['fin']||!rt_both($r,$now))return;
    $r['remaining']=max(0,$r['remaining']-$elapsed);
    if($r['remaining']>0)return;
    $s=&$r['game'];$before=$s;
    switch($s['phase']){
        case 'choose':
            // A timeout chooses the first unblocked Attribute, not the hidden rival's weakness.
            for($i=0;$i<6;$i++)if($i!==$s['blocked']){$s['selected']=$i;break;}
            $s['phase']='reaction';rt_phase($r);break;
        case 'forced':$s['phase']='reaction';rt_phase($r);break;
        case 'reaction':rt_resolve($s);rt_gate($r,'reveal',$before);break;
        case 'result':rt_collect($s);rt_gate($r,'collect',$before);break;
    }
    unset($s);
}
function rt_snapshot(array $r,int $p,int $now): array {
    $gate=null;
    if($r['gate']){
        $g=$r['gate'];$details=$g['details'];
        if(isset($details['peek'])&&$details['p']!==$p)unset($details['peek']);
        $gate=['id'=>$g['id'],'kind'=>$g['kind'],'ack'=>$g['ack'],'details'=>$details,
            'before'=>$g['before']===null?null:rt_view($g['before'],$p)];
    }
    return ['code'=>$r['code'],'seat'=>$p,'rev'=>$r['rev'],'game'=>$r['game']?rt_view($r['game'],$p):null,'gate'=>$gate,
        'remaining'=>$r['remaining'],'duration'=>$r['duration'],'players'=>array_map(fn($x)=>$x===null?null:
            ['online'=>rt_online($x,$now),'ready'=>$x['ready']],$r['players']),'left'=>$r['left']];
}
function rt_err(int $status,string $error): array{return [$status,['ok'=>false,'error'=>$error]];}
function rt_result(array $r,int $p,int $now,array $extra=[]): array {
    return [200,array_merge(['ok'=>true,'room'=>rt_snapshot($r,$p,$now)],$extra)];
}
function rt_perform(array &$rooms,array $d,int $now): array {
    foreach($rooms as $key=>$r)if($now-$r['updated']>RT_TTL*1000)unset($rooms[$key]);
    $action=$d['action']??null;
    if($action==='health'){
        $stats=rt_stats();if(count($stats)!==32)throw new RuntimeException('Invalid roster');
        foreach($stats as $values)if(count($values)!==6)throw new RuntimeException('Invalid Attributes');
        return [200,['ok'=>true,'version'=>'1.0']];
    }
    if($action==='create'){
        if(count($rooms)>=RT_MAX)return rt_err(503,'serverFull');
        do{$code='';for($i=0;$i<6;$i++)$code.='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[random_int(0,31)];}while(isset($rooms[$code]));
        $rooms[$code]=['code'=>$code,'players'=>[rt_player($now),null],'game'=>null,'gate'=>null,'rev'=>0,
            'remaining'=>0,'duration'=>0,'tick'=>$now,'updated'=>$now,'left'=>false];
        return rt_result($rooms[$code],0,$now,['token'=>$rooms[$code]['players'][0]['token']]);
    }
    $code=$d['code']??null;
    if(!is_string($code)||!preg_match('/^[A-HJ-NP-Z2-9]{6}$/D',$code))return rt_err(400,'badCode');
    if(!isset($rooms[$code]))return rt_err(404,'noRoom');
    $r=&$rooms[$code];
    if($action==='join'){
        if($r['players'][1]!==null||$r['left']||$r['game'])return rt_err(409,'full');
        $r['players'][1]=rt_player($now);$r['updated']=$now;$r['rev']++;
        return rt_result($r,1,$now,['token'=>$r['players'][1]['token']]);
    }
    $token=$d['token']??null;$p=-1;
    if(is_string($token)&&preg_match('/^[a-f0-9]{48}$/D',$token))foreach($r['players'] as $i=>$player)
        if($player!==null&&hash_equals($player['token'],$token))$p=$i;
    if($p<0)return rt_err(403,'badToken');
    // Count elapsed time only when both were present before this request.
    rt_tick($r,$now);$r['players'][$p]['seen']=$r['updated']=$now;
    if($action==='leave'){
        if(!$r['game']&&$p===1){$r['players'][1]=null;$r['players'][0]['ready']=false;$r['rev']++;}
        else {$r['left']=true;$r['rev']++;}
        return [200,['ok'=>true]];
    }
    if($action==='poll')return rt_result($r,$p,$now);
    if($r['left'])return rt_err(409,'peerLeft');
    if($action==='ack'){
        $g=$r['gate'];
        if($g&&($d['id']??null)===$g['id']){
            $r['gate']['ack'][$p]=true;
            if($r['gate']['ack'][0]&&$r['gate']['ack'][1]){
                $r['gate']=null;$r['rev']++;$r['tick']=$now;
            }
        }
        return rt_result($r,$p,$now);
    }
    if(($d['rev']??null)!==$r['rev'])return rt_result($r,$p,$now,['error'=>'stale']);
    if(!rt_both($r,$now))return rt_result($r,$p,$now,['error'=>'peerOffline']);
    if($action==='ready'){
        if($r['gate']||($r['game']&&!$r['game']['fin']))return rt_err(409,'unavailable');
        $r['players'][$p]['ready']=true;
        if($r['players'][0]['ready']&&$r['players'][1]['ready']){
            $r['players'][0]['ready']=$r['players'][1]['ready']=false;
            $r['game']=rt_game();rt_gate($r,'deal',null);
        }else $r['rev']++;
        return rt_result($r,$p,$now);
    }
    if(!$r['game']||$r['gate']||$r['game']['fin'])return rt_result($r,$p,$now,['error'=>'unavailable']);
    $s=&$r['game'];
    if($action==='choose'){
        $i=$d['attribute']??null;
        if($s['phase']!=='choose'||$s['turn']!==$p||!is_int($i)||$i<0||$i>5||$i===$s['blocked']||
            $r['duration']-$r['remaining']<3000)return rt_result($r,$p,$now,['error'=>'unavailable']);
        $s['selected']=$i;$s['phase']='reaction';rt_phase($r);
    }elseif($action==='cast'){
        $k=$d['spell']??null;
        if(!is_string($k)||!rt_can($s,$p,$k))return rt_result($r,$p,$now,['error'=>'unavailable']);
        $before=$s;$oldRemaining=$r['remaining'];$oldDuration=$r['duration'];$event=rt_cast($s,$p,$k);
        rt_gate($r,'cast',$before,$event);
        // Keep any unused part of the window, with a small grace period after the spell.
        if($s['phase']===$before['phase']){
            $r['remaining']=max(3000,$oldRemaining);$r['duration']=max($oldDuration,$r['remaining']);
        }
    }else return rt_err(400,'badRequest');
    return rt_result($r,$p,$now);
}
// Separate lock file permits atomic replacement of the data file. No public game data.
function rt_store(array $d): array {
    $dir=rtrim(sys_get_temp_dir(),DIRECTORY_SEPARATOR).DIRECTORY_SEPARATOR.'rat-trumps-'.substr(hash('sha256',__FILE__),0,32);
    $mask=umask(0077);
    try {
        if(!is_dir($dir)&&!@mkdir($dir,0700)&&!is_dir($dir))throw new RuntimeException('store');
        if(is_link($dir)||!is_writable($dir)||(function_exists('posix_geteuid')&&fileowner($dir)!==posix_geteuid()))throw new RuntimeException('store owner');
        $lock=$dir.'/lock';$path=$dir.'/rooms.json';
        if(is_link($lock)||is_link($path))throw new RuntimeException('store link');
        $f=fopen($lock,'c+');if(!$f)throw new RuntimeException('lock');
        try {
            if(!flock($f,LOCK_EX))throw new RuntimeException('flock');
            $raw=is_file($path)?file_get_contents($path):'[]';
            $rooms=json_decode($raw,true,512,JSON_THROW_ON_ERROR);
            $result=rt_perform($rooms,$d,(int)floor(microtime(true)*1000));
            $json=json_encode($rooms,JSON_THROW_ON_ERROR);
            $tmp=tempnam($dir,'rt-');if($tmp===false)throw new RuntimeException('temp');
            try {if(file_put_contents($tmp,$json)!==strlen($json)||!rename($tmp,$path))throw new RuntimeException('save');}
            finally {if(is_file($tmp))unlink($tmp);}
            return $result;
        } finally {flock($f,LOCK_UN);fclose($f);}
    } finally {umask($mask);}
}
if(defined('RT_TEST'))return;
header('Cache-Control: no-store, private, max-age=0');
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');
header('X-Frame-Options: DENY');
function rt_reply(array $result): void {http_response_code($result[0]);echo json_encode($result[1],JSON_UNESCAPED_UNICODE);exit;}
if(($_SERVER['REQUEST_METHOD']??'')!=='POST')rt_reply(rt_err(405,'badRequest'));
if(stripos($_SERVER['CONTENT_TYPE']??'','application/json')!==0||($_SERVER['HTTP_SEC_FETCH_SITE']??'')==='cross-site')rt_reply(rt_err(415,'badRequest'));
$body=file_get_contents('php://input',false,null,0,4097);
$d=$body!==false&&strlen($body)<=4096?json_decode($body,true):null;
if(!is_array($d))rt_reply(rt_err(400,'badRequest'));
try {rt_reply(rt_store($d));}catch(Throwable $e){error_log('Rat Trumps: '.$e->getMessage());rt_reply(rt_err(500,'storeUnavailable'));}
