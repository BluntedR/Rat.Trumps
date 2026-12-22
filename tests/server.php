<?php
// Run: php tests/server.php (CLI only). Does not touch the live room store.
if(PHP_SAPI!=='cli'){http_response_code(404);exit;}
define('RT_TEST',true);require dirname(__DIR__).'/rat-game.php';
function check($ok,string $why): void{if(!$ok)throw new RuntimeException($why);}
function conserved(array $s): void{
    $all=array_merge($s['decks'][0],$s['decks'][1],$s['pot']);
    check(count($all)===32&&count(array_unique($all))===32,'card conservation');
}
function callrt(array &$r,array $d,int $n): array{return rt_perform($r,$d,$n)[1];}
$r=[];$n=100000;$a=callrt($r,['action'=>'create'],$n);check($a['ok'],'create');
$code=$a['room']['code'];$A=['code'=>$code,'token'=>$a['token']];
$b=callrt($r,['action'=>'join','code'=>$code],$n);check($b['ok'],'join');
$B=['code'=>$code,'token'=>$b['token']];check($A['token']!==$B['token'],'independent tokens');
check(!callrt($r,['action'=>'join','code'=>$code],$n)['ok'],'third player denied');
check(!callrt($r,['action'=>'poll','code'=>$code,'token'=>str_repeat('0',48)],$n)['ok'],'invalid token rejected');
$rev=$b['room']['rev'];
$a=callrt($r,array_merge($A,['action'=>'ready','rev'=>$rev]),$n);
$b=callrt($r,array_merge($B,['action'=>'ready','rev'=>$a['room']['rev']]),$n);$g=$b['room']['gate'];
check($g['kind']==='deal','both ready starts match');
$a=callrt($r,array_merge($A,['action'=>'poll']),$n);
check(preg_match('/^[0-9a-f]{32}$/',$a['room']['game']['matchId'])===1,'match ID format');
check($a['room']['game']['matchId']===$b['room']['game']['matchId'],'two seats share match ID');
check(rt_game()['matchId']!==rt_game()['matchId'],'new game gets a new ID');
foreach([$a,$b] as $v){$p=$v['room']['seat'];$s=$v['room']['game'];check($s['decks'][$p][0]!==null,'own rat');check(!array_filter($s['decks'][1-$p]),'hidden opposing deck');check(count(array_filter($s['decks'][$p]))===1,'own deck hidden');check($s['hands'][1-$p]===[true,true,true],'hidden spells');check(strpos(json_encode($v),$p===0?$B['token']:$A['token'])===false,'no peer token');}
$a=callrt($r,array_merge($A,['action'=>'ack','id'=>$g['id']]),$n);
check($a['room']['gate']!==null,'first ack waits');
$b=callrt($r,array_merge($B,['action'=>'ack','id'=>$g['id']]),$n);
check($b['room']['gate']===null,'second ack opens clock');
$leader=$b['room']['game']['turn'];$P=$leader===0?$A:$B;$Q=$leader===0?$B:$A;
$rev=$b['room']['rev'];
$early=callrt($r,array_merge($P,['action'=>'choose','attribute'=>1,'rev'=>$rev]),$n);
check($early['error']==='unavailable','minimum magic window');
$n+=3100;
$wrong=callrt($r,array_merge($Q,['action'=>'choose','attribute'=>1,'rev'=>$rev]),$n);
check($wrong['error']==='unavailable','wrong player cannot choose');
$chosen=callrt($r,array_merge($P,['action'=>'choose','attribute'=>1,'rev'=>$rev]),$n);
check($chosen['room']['game']['phase']==='reaction','leader chooses');
$stale=callrt($r,array_merge($P,['action'=>'choose','attribute'=>2,'rev'=>$rev]),$n);
check($stale['error']==='stale','stale choice rejected');
for($i=0;$i<100;$i++){
    $s=rt_game();conserved($s);
    $rounds=0;
    while(!$s['fin']&&$rounds++<10000){
        // Exercise every legal spell for each player, keeping a single shared deal.
        if($s['phase']==='choose'){
            foreach([0,1] as $p)foreach($s['hands'][$p] as $k)if(rt_can($s,$p,$k)){rt_cast($s,$p,$k);conserved($s);break;}
            $s['selected']=$s['blocked']===0?1:0;
        }
        $s['phase']='reaction';
        foreach([0,1] as $p)foreach($s['hands'][$p] as $k)if(rt_can($s,$p,$k)){rt_cast($s,$p,$k);conserved($s);break;}
        if($s['phase']==='choose'){$s['selected']=$s['blocked']===0?1:0;$s['phase']='reaction';}
        rt_resolve($s);
        foreach([0,1] as $p)foreach($s['hands'][$p] as $k)if(rt_can($s,$p,$k)){rt_cast($s,$p,$k);break;}
        $plan=rt_plan($s);rt_collect($s);conserved($s);
        check([count($s['decks'][0]),count($s['decks'][1])]===$plan['counts'],'settlement');
    }
    check($s['fin'],'match completion');
}
echo "Server API, private views, turn checks, gates and 100 matches passed.\n";
