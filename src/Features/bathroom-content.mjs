export const bathSources={
 S12:['Royal Children’s Hospital · 婴儿皮肤护理','https://www.rch.org.au/kidsinfo/fact_sheets/Skincare_for_babies/'],
 S01:['WHO · 新生儿照护','https://www.who.int/tools/your-life-your-health/life-phase/newborns-and-children-under-5-years/caring-for-newborns'],
 S02:['NHS · 宝宝清洁与洗浴','https://www.nhs.uk/baby/caring-for-a-newborn/washing-and-bathing-your-baby/'],
 S03:['AAP · 宝宝洗浴','https://www.healthychildren.org/English/ages-stages/baby/bathing-skin-care/Pages/Bathing-Your-Newborn.aspx'],
 S04:['Nationwide Children’s · 洗浴水温','https://www.nationwidechildrens.org/family-resources-education/health-wellness-and-safety-resources/helping-hands/bathing-your-baby'],
 S05:['AAP · 婴儿水中安全','https://www.healthychildren.org/English/safety-prevention/at-play/Pages/Infant-Water-Safety.aspx'],
 S06:['CDC · 洗手五步','https://www.cdc.gov/clean-hands/about/index.html'],
 S07:['AAD · 湿疹皮肤保湿','https://www.aad.org/public/diseases/eczema/insider/moisturizer-reduce-flares'],
 S08:['CUH · 新生儿病房抚触指导（特定场景）','https://www.cuh.nhs.uk/patient-information/infant-massage-on-the-neonatal-unit/'],
 S09:['AAP · 婴儿抚触','https://www.healthychildren.org/English/ages-stages/baby/Pages/the-benefits-of-baby-massage.aspx'],
 S10:['AAD · 宝宝皮肤、头发与指甲','https://www.aad.org/public/everyday-care/skin-care-basics/care/baby-care-skin-hair-nails'],
 S11:['AAP · 家庭防中毒','https://www.healthychildren.org/English/safety-prevention/all-around/Pages/Poison-Prevention.aspx']};
export const bathZones=[['bath-game','浴缸','洗浴与水温','tub'],['clean-care','洗手台','清洁与回应','sink'],['bath-supplies','置物架','认识洗护用品','shelf'],['bath-towels','毛巾挂钩','清洁、待洗与晾干','towels'],['after-bath','浴巾与收纳','轻拍干、穿衣与归位','dry']];
export const careProducts={
 'massage-oil':{name:'婴儿抚触油',shape:'oil',color:'#e4cd91',use:'抚触时可选的用品，不用油也可以。',when:'宝宝清醒、平静且愿意时，先暖手、等待回应。',stop:'哭闹、转开或皱眉就停手；特殊护理遵循照护团队建议。',note:'不使用成人按摩油、坚果类油或自制食用油配方。病房抚触方案不能直接套用到所有家庭。',sources:['S08','S09']},
 moisturizer:{name:'面霜',shape:'cream',color:'#bbd5c9',use:'根据皮肤需要选择保湿护理，可以跳过。',when:'干燥或湿疹护理按实际情况与专业建议安排。',stop:'破损、渗液、早产或正在治疗时，先咨询专业人员。',note:'湿疹保湿属于疾病护理，不代表所有健康宝宝都必须涂抹。无香精标签也不能保证不过敏。',sources:['S07','S10']},
 'nail-clipper':{name:'婴儿指甲工具',shape:'clipper',color:'#adcbd6',use:'按需修整锋利甲缘，也可使用婴儿指甲锉。',when:'光线充足，宝宝安静放松，成人稳定托住手指。',stop:'宝宝突然挥手时，先放下工具。',note:'不贴肉剪、不追求一次剪完；屏幕示意不能判断现实中的修剪深度。',sources:['S02','S10']},
 'baby-cleanser':{name:'婴儿清洁产品',shape:'cleanser',color:'#d9c5ad',use:'清水清洁，或按需要少量使用适宜的温和产品。',when:'核对真实包装说明，清洁后冲净并避开眼口。',stop:'宝宝出现不适时停止，避免反复加用。',note:'泡沫多少不代表清洁效果；备物时不强制选择清洁产品。',sources:['S03']}};
export const bathFacts=[
 {id:'first-bath',title:'第一次洗浴，不急着开始',text:'健康足月新生儿首次洗浴一般推迟至少24小时；医疗团队有特别安排时依其指导。',sources:['S01','S03']},
 {id:'frequency',title:'每天不一定需要全身洗浴',text:'可按宝宝的状态与需要清洁脸、颈、手和尿布区域。湿疹等治疗护理另按专业方案。',sources:['S02','S07']},
 {id:'supervision',title:'坐得稳，也仍需要成人照护',text:'成人持续近距离照护。需要离开时，先把宝宝安全抱出并一起离开，不交给年长孩子看水。',sources:['S02','S05']},
 {id:'eyes',title:'一只眼，用一块干净材料',text:'眼周从靠鼻一侧向外轻拭；另一只眼更换干净材料。耳部只清洁外侧，不进入耳道。',sources:['S02']},
 {id:'temperature',title:'调水后，重新检查',text:'演练采用37–38°C教学容差，参考医院约37.8°C的建议。它不是所有机构统一的水温界线，也不能替代现实测量与成人复核。',sources:['S04']},
 {id:'storage',title:'盖好、分开、放稳妥',text:'家庭清洁剂和药品保留原包装，上锁放在儿童看不见、够不到处。干净衣物与用过的布分开收纳。',sources:['S11']}
];
export const cleanRegions=[['face','脸部'],['folds','颈部与褶皱'],['body','身体']];
export const dryRegions=[['body','身体'],['neck','颈部'],['armpits','腋下']];
export const kitItems=[['towel','浴巾'],['cloth','清洁布'],['clothes','尿布与衣物']];
export const bathPhaseTitle={choose:'今天怎样清洁？',prepare:'把需要的放到手边',water:'先检查水温',support:'始终托稳头颈',clean:'轻轻清洁，留意回应',transfer:'安全抱出，放到浴巾上',dry:'轻拍干，再穿衣保暖',tidy:'把水排空，用品归位',done:'带走三个小要点'};
export const bathContentMeta={version:'2026-11-24.1',checked:'2026-11-24',clinicalReview:null};
