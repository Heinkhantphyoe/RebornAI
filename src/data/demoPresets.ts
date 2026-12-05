import type { DemoPreset, ReuseIdea } from '../types/reborn';

export const DEMO_PRESETS: DemoPreset[] = [
  {
    id: 'fabric-baby-shirt',
    title: 'Leftover Textile Scraps',
    shortBeforeAfter: 'Fabric scraps → Baby shirt',
    badge: 'Featured Pitch Demo',
    category: 'fabric_textile',
    wasteImageUrl: '/demo/images/fabric.jpg',
    fallbackConceptImageUrl: '/demo/images/baby-shirt.jpg',
    fallbackVideoUrl: '/demo/videos/baby-shirt.mp4',
    defaultQuantity: 3,
    defaultUnit: 'kg',
    defaultLocation: 'Kuala Lumpur, Malaysia',
    preloadedAnalysis: {
      analysis: {
        identifiedMaterial: 'Assorted woven and knit cotton-blend fabric offcuts',
        category: 'fabric_textile',
        confidenceLevel: 'moderate',
        uncertaintyNote:
          'Fiber blend (100% cotton vs. poly-cotton), chemical dye fastness, and wash history cannot be confirmed from a photograph alone.',
        visibleCharacteristics: [
          'Soft woven and interlock-knit drape',
          'Medium-to-large irregular tailoring offcuts',
          'Clean surface appearance with varied neutral and pastel tones',
        ],
        conditionSummary:
          'Appears dry and free of heavy tearing; suitable for sorting and inspection prior to sewing.',
        inspectionRequiredNotice:
          'Before making children’s garments, inspect for fiber softness, wash thoroughly with gentle fragrance-free detergent, test colorfastness, and avoid small detachable buttons or loose trim.',
      },
      reuseIdeas: [
        {
          id: 'baby-shirt-concept',
          title: 'Soft Patchwork Baby & Toddler Shirt',
          proposedProduct: 'Soft, breathable baby or toddler shirt sewn from sorted offcuts',
          suitabilityReason:
            'Larger clean cotton-like panels can be pieced into soft upper-body garments with minimal material waste.',
          preparationSteps: [
            'Sort pieces by softness, stretch, and breathable cotton-like feel.',
            'Pre-wash and sanitize all fabric scraps with mild, baby-safe detergent.',
            'Check fabric weight and eliminate stiff, frayed, or synthetic-heavy pieces.',
            'Cut simple flat-seam patterns to minimize skin irritation.',
          ],
          toolsOrSkills: [
            'Basic home sewing machine or overlock serger',
            'Fabric shears, chalk, and soft cotton thread',
            'Simple infant/toddler shirt pattern',
          ],
          safetyConsiderations: [
            'Do not assume fiber safety from a photo—verify breathable, non-irritating texture in person.',
            'Avoid choking hazards such as small decorative buttons, beads, or loose ribbons.',
            'Use flat, enclosed seams and label care/fabric check status before donation.',
          ],
          practicalNextStep:
            'Bundle clean, soft panels by size and connect with a local community sewing circle or tailoring workshop.',
          targetBeneficiaryHint: 'Community family support centers or maternity donation drives',
          storySeed:
            'Tailoring scraps saved from disposal could become a comfortable everyday shirt for a growing child.',
          fallbackVideoUrl: '/demo/videos/baby-shirt.mp4',
        },
        {
          id: 'reusable-market-totes',
          title: 'Foldable Reusable Grocery & Book Pouches',
          proposedProduct: 'Lightweight washable drawstring pouches and carry bags',
          suitabilityReason:
            'Mixed smaller offcuts that are too narrow for garments work well when stitched into everyday pouches.',
          preparationSteps: [
            'Trim uneven edges into uniform rectangular panels.',
            'Pair lighter prints with sturdier backing pieces for double-layer strength.',
            'Stitch reinforced French seams and add cotton cord handles.',
          ],
          toolsOrSkills: ['Sewing machine', 'Iron & pressing board', 'Measuring tape'],
          safetyConsiderations: [
            'Not intended for unwrapped hot food unless lined with verified food-safe material.',
            'Reinforce handle stitching so bags safely hold 3–5 kg.',
          ],
          practicalNextStep:
            'Test one prototype bag with 2–3 offcuts to set a repeatable community workshop template.',
          targetBeneficiaryHint: 'Zero-waste community markets and neighborhood book clubs',
          storySeed:
            'Offcuts that once swept the cutting room floor can replace dozens of single-use plastic bags.',
          fallbackVideoUrl: '/demo/videos/grocery-pouch.mp4',
        },
        {
          id: 'quilt-cushion-covers',
          title: 'Color-Blocked Cushion & Seat Covers',
          proposedProduct: 'Durable patchwork cushion covers for community reading corners',
          suitabilityReason:
            'Varied colors and textures naturally create appealing geometric patchwork with near-zero scrap loss.',
          preparationSteps: [
            'Press fabrics flat and cut into consistent squares or strips.',
            'Piece blocks together and add an envelope-style back closure.',
            'Overlock raw interior edges for machine-washable durability.',
          ],
          toolsOrSkills: ['Rotary cutter & mat', 'Standard sewing machine'],
          safetyConsiderations: [
            'Ensure fabrics are clean, odor-free, and securely stitched along all seams.',
          ],
          practicalNextStep:
            'Coordinate color palettes and offer finished covers to a local youth learning space.',
          targetBeneficiaryHint: 'Community libraries, shelters, and early-learning centers',
          storySeed:
            'Small leftover panels stitched together can turn a bare floor into a warm reading corner.',
          fallbackVideoUrl: '/demo/videos/cushion-cover.mp4',
        },
      ],
      opportunities: [
        {
          groupType: 'Local Tailoring & Social-Enterprise Sewing Workshops',
          examples: ['Independent garment makers', 'Women-led community sewing cooperatives'],
          potentialRole: 'Inspect fabric softness and transform sorted offcuts into small garments or pouches.',
          disclaimer: 'Suggested opportunity only — not a confirmed buyer, recipient, or partnership.',
        },
        {
          groupType: 'Family Charities & Community Donation Drives',
          examples: ['Neighborhood family resource centers', 'Refugee & shelter clothing initiatives'],
          potentialRole: 'Receive properly washed, inspected, and safety-checked finished garments.',
          disclaimer: 'Suggested opportunity only — not a confirmed buyer, recipient, or partnership.',
        },
      ],
      generatedAt: new Date().toISOString(),
      isDemoFallback: true,
      sourceLabel: 'Preloaded Pitch Demo',
    },
    fallbackStory: {
      storyHeadline: 'Fabric scraps given a gentle second life',
      storyNarrative:
        'What looked like leftover cutting-table waste could be sorted, carefully washed, and sewn by a skilled community maker into a soft everyday shirt—turning discarded textile potential into warmth for a young family.',
      socialImpactMessage:
        'Fabric that might have been thrown away could become something meaningful for a child in need.',
    },
  },
  {
    id: 'wood-study-desk',
    title: 'Timber & Plywood Offcuts',
    shortBeforeAfter: 'Wood offcuts → Study desk',
    badge: 'Community Impact',
    category: 'wood_offcuts',
    wasteImageUrl: '/demo/images/wood.jpg',
    fallbackConceptImageUrl: '/demo/images/study-desk.jpg',
    fallbackVideoUrl: '/demo/videos/study-table.mp4',
    defaultQuantity: 12,
    defaultUnit: 'kg',
    defaultLocation: 'Petaling Jaya, Malaysia',
    preloadedAnalysis: {
      analysis: {
        identifiedMaterial: 'Assorted solid timber planks and engineered wood offcuts',
        category: 'wood_offcuts',
        confidenceLevel: 'moderate',
        uncertaintyNote:
          'Internal moisture, hidden nails, and chemical treatments (e.g., CCA pressure treatment or formaldehyde resins) cannot be verified from photos alone.',
        visibleCharacteristics: [
          'Straight-edged board and baton offcuts',
          'Mixed wood grain tones and varying thicknesses',
          'Dry visible surface with minor saw-cut ends',
        ],
        conditionSummary:
          'Appears structurally intact at surface level; requires hardware check, moisture inspection, and sanding before furniture assembly.',
        inspectionRequiredNotice:
          'Inspect thoroughly for nails, staples, rot, or chemical coatings. Never burn or sand treated wood indoors without PPE, and verify joint load stability before child use.',
      },
      reuseIdeas: [
        {
          id: 'child-study-desk',
          title: 'Compact Upcycled Student Study Desk',
          proposedProduct: 'Small flat-top study desk with under-shelf storage for books',
          suitabilityReason:
            'Wider flat boards can be edge-joined for a sturdy tabletop while narrower offcuts serve as legs and cross-braces.',
          preparationSteps: [
            'Check every board with a magnet/visual scan for nails, screws, or staples.',
            'Verify wood is untreated and dry; plane or sand edges smooth (80→180 grit).',
            'Join wide boards cleanly for the desk surface and reinforce leg joints with mortise, dowel, or bracket hardware.',
            'Finish with a low-VOC water-based sealant and round all sharp corners.',
          ],
          toolsOrSkills: [
            'Circular or hand saw, orbital sander',
            'Wood clamps, drill/driver, carpentry square',
            'Basic joinery experience',
          ],
          safetyConsiderations: [
            'Do not use chemically pressure-treated timber for indoor children’s furniture.',
            'Test desk stability and weight bearing before handing over to any student.',
            'Round all outer corners and sand splinter-prone edges thoroughly.',
          ],
          practicalNextStep:
            'Measure the longest straight offcuts and sketch a 70×50 cm tabletop plan with a local woodworking maker.',
          targetBeneficiaryHint: 'After-school tutoring centers and low-income student households',
          storySeed:
            'Workshop wood offcuts can be planed and joined into a dedicated place for homework and curiosity.',
          fallbackVideoUrl: '/demo/videos/study-table.mp4',
        },
        {
          id: 'book-step-stool',
          title: 'Modular Tabletop Book Rack & Organizer',
          proposedProduct: 'Angled desktop bookshelf for textbooks and stationery',
          suitabilityReason:
            'Shorter board offcuts under 40 cm are ideal for small joinery items that carry moderate loads.',
          preparationSteps: [
            'Trim offcuts to matching side and base widths.',
            'Sand faces smooth and assemble with wood glue and countersunk screws.',
          ],
          toolsOrSkills: ['Hand saw', 'Drill', 'Sandpaper'],
          safetyConsiderations: ['Ensure stable base geometry so full book stacks cannot tip over.'],
          practicalNextStep: 'Group matching-thickness offcuts together for quick batch assembly.',
          targetBeneficiaryHint: 'Community classrooms and student hostels',
          storySeed: 'Short timber ends become tidy desktop shelves that keep schoolbooks organized.',
          fallbackVideoUrl: '/demo/videos/book-rack.mp4',
        },
        {
          id: 'community-planter-boxes',
          title: 'Raised Herb & Nursery Planter Boxes',
          proposedProduct: 'Slatted wooden planter boxes for community gardens',
          suitabilityReason:
            'Irregular grain or minor cosmetic blemishes do not affect outdoor garden box utility.',
          preparationSteps: [
            'Confirm wood is untreated if growing edible herbs.',
            'Assemble slats with drainage gaps and line interior with breathable landscape fabric.',
          ],
          toolsOrSkills: ['Saw', 'Hammer or driver', 'Measuring tape'],
          safetyConsiderations: [
            'Avoid painted, laminated, or chemically treated wood for edible plant beds.',
          ],
          practicalNextStep: 'Offer sorted lengths to a neighborhood urban-farming group.',
          targetBeneficiaryHint: 'School gardens and urban community farms',
          storySeed: 'Leftover workshop planks frame fresh soil for neighborhood vegetable beds.',
          fallbackVideoUrl: '/demo/videos/plant-box.mp4',
        },
      ],
      opportunities: [
        {
          groupType: 'Local Furniture Makers & Maker-Spaces',
          examples: ['Independent carpentry studios', 'Vocational woodworking workshops'],
          potentialRole: 'Inspect timber safety, mill matching dimensions, and assemble sturdy desks.',
          disclaimer: 'Suggested opportunity only — not a confirmed buyer, recipient, or partnership.',
        },
        {
          groupType: 'Education & Community Learning Initiatives',
          examples: ['Community tutoring hubs', 'Rural school library programs'],
          potentialRole: 'Identify families or classrooms in need of verified, safe study furniture.',
          disclaimer: 'Suggested opportunity only — not a confirmed buyer, recipient, or partnership.',
        },
      ],
      generatedAt: new Date().toISOString(),
      isDemoFallback: true,
      sourceLabel: 'Preloaded Pitch Demo',
    },
    fallbackStory: {
      storyHeadline: 'Yesterday’s leftover wood, tomorrow’s learning space',
      storyNarrative:
        'Timber offcuts that would otherwise be discarded in a workshop bin could be carefully inspected, sanded smooth, and crafted into a solid study desk—creating a quiet corner where a student can read, draw, and dream.',
      socialImpactMessage:
        'Yesterday’s leftover wood could become tomorrow’s learning space.',
    },
  },
  {
    id: 'plastic-desk-organizer',
    title: 'Clean HDPE Plastic Material',
    shortBeforeAfter: 'Clean plastic → Desk organizer',
    badge: 'Everyday Utility',
    category: 'plastic_materials',
    wasteImageUrl: '/demo/images/HDPEplastic.webp',
    fallbackConceptImageUrl: '/demo/images/Deskorganizer.jpg',
    fallbackVideoUrl: '/demo/videos/desk-organizer.mp4',
    defaultQuantity: 4,
    defaultUnit: 'kg',
    defaultLocation: 'Penang, Malaysia',
    preloadedAnalysis: {
      analysis: {
        identifiedMaterial: 'Clean rigid post-consumer or offcut plastic (likely HDPE/PP)',
        category: 'plastic_materials',
        confidenceLevel: 'moderate',
        uncertaintyNote:
          'Exact resin code, prior chemical/food residues, and thermal additives cannot be guaranteed solely from visual inspection.',
        visibleCharacteristics: [
          'Rigid opaque polymer surface',
          'Clean, dry appearance without heavy soil',
          'Consistent wall thickness suited for cutting or thermo-forming',
        ],
        conditionSummary:
          'Appears clean and rigid; verify resin markings (#2 HDPE / #5 PP) and wash thoroughly before processing.',
        inspectionRequiredNotice:
          'Never melt plastic indoors without dedicated fume extraction. Avoid food-contact, hot-liquid, or children’s mouthable items unless resin purity is lab/manufacturer verified.',
      },
      reuseIdeas: [
        {
          id: 'modular-desk-organizer',
          title: 'Modular Stationery & Desk Organizer',
          proposedProduct: 'Multi-compartment desk caddy for pens, rulers, and cables',
          suitabilityReason:
            'Rigid, lightweight, and moisture-resistant plastic holds crisp shapes for everyday non-food desk storage.',
          preparationSteps: [
            'Verify resin codes and remove any adhesive labels or residues.',
            'Wash thoroughly with warm soapy water and dry completely.',
            'Cut and bevel rigid panels or use a verified community Precious Plastic sheet press.',
            'Assemble interlocking slots cleanly without sharp burrs.',
          ],
          toolsOrSkills: [
            'Safety utility knife / fine-tooth saw & deburring file',
            'Or community plastic-recycling sheet press',
          ],
          safetyConsiderations: [
            'Do not heat or melt unknown mixed plastics in unventilated spaces.',
            'Keep strictly for non-food, non-toy utility storage.',
            'Sand or deburr all cut edges to remove sharp corners.',
          ],
          practicalNextStep:
            'Sort clean plastic by resin number and color, then bring to a local micro-recycling workshop.',
          targetBeneficiaryHint: 'Community co-working spaces, schools, and youth workshops',
          storySeed:
            'Clean recovered plastic gets a structured second life holding pencils and tools on a student’s desk.',
          fallbackVideoUrl: '/demo/videos/desk-organizer.mp4',
        },
        {
          id: 'cable-hardware-bins',
          title: 'Stackable Hardware & Craft Supply Bins',
          proposedProduct: 'Labeled drawer dividers for screws, buttons, and small parts',
          suitabilityReason:
            'Durable water-resistant surfaces clean easily and resist workshop wear.',
          preparationSteps: [
            'Trim containers or panels to uniform drawer height.',
            'Smooth cut rims with fine abrasive paper and add clear labels.',
          ],
          toolsOrSkills: ['Heavy shears or fine saw', 'Sandpaper'],
          safetyConsiderations: ['Avoid storing high-heat items or harsh solvents inside unknown plastics.'],
          practicalNextStep: 'Standardize 2–3 bin footprints for easy stacking.',
          targetBeneficiaryHint: 'Repair cafés and school maker labs',
          storySeed: 'Single-purpose plastic packaging becomes years-long workshop organization.',
          fallbackVideoUrl: '/demo/videos/hardware-bins.mp4',
        },
        {
          id: 'plant-labels-markers',
          title: 'Weatherproof Garden Plant Markers & Clips',
          proposedProduct: 'Durable reusable plant stakes and seedling labels',
          suitabilityReason:
            'HDPE/PP resists rain, soil moisture, and outdoor wear far longer than paper or softwood tags.',
          preparationSteps: [
            'Clean plastic strips and cut tapered stake tips.',
            'Mark with weatherproof grease pencil or engraved labels.',
          ],
          toolsOrSkills: ['Tin snips or heavy shears', 'Sandpaper'],
          safetyConsiderations: ['Smooth pointed tips enough to prevent accidental scrapes.'],
          practicalNextStep: 'Partner with a neighborhood garden to cut 50 reusable tags in one afternoon.',
          targetBeneficiaryHint: 'Urban farms and school botanical corners',
          storySeed: 'Tough plastic scraps keep community seedlings clearly labeled season after season.',
          fallbackVideoUrl: '/demo/videos/plant-markers.mp4',
        },
      ],
      opportunities: [
        {
          groupType: 'Community Plastic Micro-Recycling Hubs',
          examples: ['Precious Plastic chapters', 'Circular design labs'],
          potentialRole: 'Verify resin type (#2/#5) and press clean plastic into usable panels or organizers.',
          disclaimer: 'Suggested opportunity only — not a confirmed buyer, recipient, or partnership.',
        },
        {
          groupType: 'Schools & Repair Cafés',
          examples: ['STEM maker clubs', 'Community tool libraries'],
          potentialRole: 'Use durable non-food organizers for stationery and repair components.',
          disclaimer: 'Suggested opportunity only — not a confirmed buyer, recipient, or partnership.',
        },
      ],
      generatedAt: new Date().toISOString(),
      isDemoFallback: true,
      sourceLabel: 'Preloaded Pitch Demo',
    },
    fallbackStory: {
      storyHeadline: 'Recovered plastic reshaped into everyday order',
      storyNarrative:
        'Clean plastic material that might otherwise sit in a landfill for decades could be sorted, washed, and crafted into a durable desk organizer—giving students and makers a practical tool built from recovered resources.',
      socialImpactMessage:
        'Clean recovered plastic doesn’t have to end up as litter—it can organize someone’s daily workspace.',
    },
  },
  {
    id: 'metal-tool-tray',
    title: 'Sheet & Scrap Metal Offcuts',
    shortBeforeAfter: 'Metal offcuts → Tool tray',
    badge: 'Workshop Utility',
    category: 'metal_offcuts',
    wasteImageUrl: '/demo/images/metal.jpg',
    fallbackConceptImageUrl: '/demo/images/Tooltray.webp',
    fallbackVideoUrl: '/demo/videos/metal-tray.mp4',
    defaultQuantity: 6,
    defaultUnit: 'kg',
    defaultLocation: 'Shah Alam, Malaysia',
    preloadedAnalysis: {
      analysis: {
        identifiedMaterial: 'Assorted sheet metal and light structural metal offcuts',
        category: 'metal_offcuts',
        confidenceLevel: 'moderate',
        uncertaintyNote:
          'Exact alloy composition (galvanized steel, mild steel, or aluminum) and surface coatings cannot be confirmed from an image alone.',
        visibleCharacteristics: [
          'Flat metallic sheet and strip profiles',
          'Visible metallic sheen with light workshop marks',
          'Rigid structural form suited to folding or riveting',
        ],
        conditionSummary:
          'Visually solid without severe deep flaking rust; edges may be razor-sharp and require deburring.',
        inspectionRequiredNotice:
          'Always wear cut-resistant gloves and eye protection when handling scrap metal. Never weld galvanized metal without industrial ventilation, and avoid food-contact or electrical-enclosure uses.',
      },
      reuseIdeas: [
        {
          id: 'workshop-tool-tray',
          title: 'Folded Metal Workshop Parts & Tool Tray',
          proposedProduct: 'Heavy-duty compartmentalized tray for wrenches, bolts, and repair tools',
          suitabilityReason:
            'Sheet metal offcuts fold into rigid, oil-resistant trays that outlast plastic equivalents in repair workshops.',
          preparationSteps: [
            'Wear thick gloves and deburr all cut edges thoroughly with a metal file.',
            'Clean off machining oils or surface dust.',
            'Score and bend tray walls on a sheet-metal brake, folding safety hems along top rims.',
            'Secure corners with pop rivets or spot welds and apply rust-inhibiting primer if mild steel.',
          ],
          toolsOrSkills: [
            'Cut-resistant gloves & safety glasses',
            'Metal file / deburring tool, aviation snips',
            'Sheet metal brake (or bench vise) & pop riveter',
          ],
          safetyConsiderations: [
            'Folded safety hems or rolled edges are essential to prevent lacerations.',
            'Do not use for food preparation, cookware, or electrical housing.',
            'Avoid grinding or welding unknown coatings without proper respirator protection.',
          ],
          practicalNextStep:
            'Check thickness with a magnet (steel vs. aluminum) and bring flat sheets to a community repair workshop.',
          targetBeneficiaryHint: 'Vocational training centers, bicycle repair co-ops, and tool libraries',
          storySeed:
            'Leftover fabrication sheet metal keeps tools tidy in a neighborhood repair shop.',
          fallbackVideoUrl: '/demo/videos/metal-tray.mp4',
        },
        {
          id: 'magnetic-parts-holder',
          title: 'Wall-Mounted Tool Strip & Magnetic Catch',
          proposedProduct: 'Workshop pegboard brackets and screw-sorting strips',
          suitabilityReason:
            'Narrow strip offcuts can be punched and bent into strong wall hooks in minutes.',
          preparationSteps: [
            'File corners round and drill mounting holes.',
            'Bend to 90-degree L-brackets and coat against corrosion.',
          ],
          toolsOrSkills: ['Drill press or hand drill', 'Bench vise', 'Metal file'],
          safetyConsiderations: ['Ensure smooth rounded corners at eye/hand height.'],
          practicalNextStep: 'Batch-cut 10 matching bracket strips from narrow scrap edges.',
          targetBeneficiaryHint: 'Community bicycle kitchens and carpentry clubs',
          storySeed: 'Narrow strip offcuts turn blank workshop walls into organized tool stations.',
          fallbackVideoUrl: '/demo/videos/wall-tool-strip.mp4',
        },
        {
          id: 'verified-scrap-recovery',
          title: 'Sorted Alloy Recovery for Local Metal Casters',
          proposedProduct: 'Clean separated aluminum/steel batch for closed-loop remelting',
          suitabilityReason:
            'Small irregular pieces that are impractical to fold still retain high material value when sorted by alloy.',
          preparationSteps: [
            'Separate ferrous (magnetic) from non-ferrous (non-magnetic) pieces.',
            'Keep free of plastic, rubber, or heavy grease.',
          ],
          toolsOrSkills: ['Magnet test', 'Heavy-duty collection bin'],
          safetyConsiderations: ['Wear puncture-resistant footwear and gloves when sorting sharp scraps.'],
          practicalNextStep: 'Contact a licensed local metal recycler or foundry workshop.',
          targetBeneficiaryHint: 'Local metal recycling enterprises',
          storySeed: 'Cleanly sorted offcuts re-enter circular manufacturing instead of landfill.',
          fallbackVideoUrl: '/demo/videos/alloy-recovery.mp4',
        },
      ],
      opportunities: [
        {
          groupType: 'Vocational Workshops & Repair Cooperatives',
          examples: ['Community bike repair hubs', 'Technical college metal labs'],
          potentialRole: 'Safely deburr, fold, and convert sheet offcuts into durable workshop trays.',
          disclaimer: 'Suggested opportunity only — not a confirmed buyer, recipient, or partnership.',
        },
        {
          groupType: 'Licensed Metal Recyclers & Fabrication Shops',
          examples: ['Local scrap recovery centers', 'Artisan metalwork studios'],
          potentialRole: 'Accept sorted ferrous/non-ferrous offcuts for responsible reuse or recovery.',
          disclaimer: 'Suggested opportunity only — not a confirmed buyer, recipient, or partnership.',
        },
      ],
      generatedAt: new Date().toISOString(),
      isDemoFallback: true,
      sourceLabel: 'Preloaded Pitch Demo',
    },
    fallbackStory: {
      storyHeadline: 'Sharp offcuts turned into reliable workshop order',
      storyNarrative:
        'Leftover metal sheets from fabrication lines could be safely deburred, folded with rolled rims, and riveted into rugged tool trays—equipping community repair hubs and apprentices with tools that last.',
      socialImpactMessage:
        'Industrial metal scraps can become dependable equipment for neighborhood repair makers.',
    },
  },
  {
    id: 'agri-seedling-pots',
    title: 'Agricultural Fiber By-Products',
    shortBeforeAfter: 'Agri by-product → Seedling pots',
    badge: 'Circular Bio-Economy',
    category: 'agricultural_byproducts',
    wasteImageUrl: '/demo/images/Agriby-product.jpg',
    fallbackConceptImageUrl: '/demo/images/Seedlingpots.jpg',
    fallbackVideoUrl: '/demo/videos/seeding-pot.mp4',
    defaultQuantity: 10,
    defaultUnit: 'kg',
    defaultLocation: 'Ipoh, Malaysia',
    preloadedAnalysis: {
      analysis: {
        identifiedMaterial: 'Dry fibrous agricultural by-product (e.g., coconut coir, rice husk, or plant fiber)',
        category: 'agricultural_byproducts',
        confidenceLevel: 'moderate',
        uncertaintyNote:
          'Moisture content, mold spores, pesticide residues, and exact crop source cannot be confirmed from a photo alone.',
        visibleCharacteristics: [
          'Loose fibrous organic texture',
          'Warm earthy brown coloration',
          'Lightweight porous volume suitable for molding or composting',
        ],
        conditionSummary:
          'Appears dry and fibrous; check for musty odor, pests, or chemical residue before indoor handling.',
        inspectionRequiredNotice:
          'Wear a dust mask when handling dry agricultural fibers. Confirm source is free of persistent herbicides before using in edible plant nurseries.',
      },
      reuseIdeas: [
        {
          id: 'biodegradable-seedling-pots',
          title: 'Biodegradable Molded Seedling Pots',
          proposedProduct: 'Breathable plantable nursery cups that replace single-use plastic polybags',
          suitabilityReason:
            'Natural plant fibers hold moisture while allowing roots to breathe and grow directly through the pot wall once planted.',
          preparationSteps: [
            'Screen fibers to remove stones or sharp woody splinters.',
            'Confirm fibers are clean and free of chemical pesticides.',
            'Blend with natural starch/cellulose binder and press into cup molds.',
            'Sun-dry or low-heat cure thoroughly so pots hold shape until transplanting.',
          ],
          toolsOrSkills: [
            'Dust mask & gloves',
            'Simple two-part cup press mold',
            'Natural tapioca/cornstarch binder & drying rack',
          ],
          safetyConsiderations: [
            'Avoid fibers exposed to persistent agricultural herbicides if growing vegetables.',
            'Dry finished pots thoroughly to prevent premature mold during storage.',
          ],
          practicalNextStep:
            'Test a 5-pot batch with local tapioca starch binder and check root drainage with a community nursery.',
          targetBeneficiaryHint: 'Community urban farms, reforestation groups, and school gardens',
          storySeed:
            'Crop husks that might have been burned in the open instead nurture new seedlings without plastic bags.',
          fallbackVideoUrl: '/demo/videos/seeding-pot.mp4',
        },
        {
          id: 'erosion-mulch-mats',
          title: 'Weed-Suppressing Tree Mulch Rings',
          proposedProduct: 'Pressed fiber rings placed around young saplings to retain soil moisture',
          suitabilityReason:
            'Dense fibrous mats insulate root zones against heat while slowly enriching soil organic matter.',
          preparationSteps: [
            'Dampen clean fibers lightly with natural binder and press into flat circular mats.',
            'Cut a radial slit to slip easily around young tree trunks.',
          ],
          toolsOrSkills: ['Flat press frame', 'Utility shears'],
          safetyConsiderations: ['Keep stored mats dry until field deployment.'],
          practicalNextStep: 'Trial mats around 10 saplings at a community park planting day.',
          targetBeneficiaryHint: 'Reforestation volunteers and municipal tree nurseries',
          storySeed: 'Farm by-products protect young saplings from drought and weeds.',
          fallbackVideoUrl: '/demo/videos/mulch-rings.mp4',
        },
        {
          id: 'mushroom-compost-substrate',
          title: 'Prepared Substrate for Community Mushroom Growing',
          proposedProduct: 'Pasteurized fiber bags for oyster mushroom cultivation (if chemical-free)',
          suitabilityReason:
            'Lignin- and cellulose-rich crop residues serve as nutrient bases for urban food cultivation.',
          preparationSteps: [
            'Verify zero fungicide/pesticide treatment at source.',
            'Hydrate, lime-pasteurize or steam-treat, and inoculate cleanly.',
          ],
          toolsOrSkills: ['Clean pasteurization drum', 'Sterile workspace practices'],
          safetyConsiderations: [
            'Only use verified chemical-free agricultural by-products for any edible mushroom substrate.',
          ],
          practicalNextStep: 'Consult an experienced local urban mushroom grower before preparing substrate.',
          targetBeneficiaryHint: 'Social-enterprise urban farms',
          storySeed: 'Harvest leftovers feed both mushrooms and soil regeneration.',
          fallbackVideoUrl: '/demo/videos/mushroom-substrate.mp4',
        },
      ],
      opportunities: [
        {
          groupType: 'Urban Farms & Community Plant Nurseries',
          examples: ['School eco-gardens', 'Community composting & seedling hubs'],
          potentialRole: 'Replace single-use black plastic seedling bags with biodegradable fiber pots.',
          disclaimer: 'Suggested opportunity only — not a confirmed buyer, recipient, or partnership.',
        },
        {
          groupType: 'Eco-Packaging & Bio-Material Startups',
          examples: ['Agricultural waste upcyclers', 'Greenhouse supply co-ops'],
          potentialRole: 'Press clean crop fibers into molded nursery trays and protective inserts.',
          disclaimer: 'Suggested opportunity only — not a confirmed buyer, recipient, or partnership.',
        },
      ],
      generatedAt: new Date().toISOString(),
      isDemoFallback: true,
      sourceLabel: 'Preloaded Pitch Demo',
    },
    fallbackStory: {
      storyHeadline: 'Harvest leftovers nurturing new roots',
      storyNarrative:
        'Agricultural fibers that often end up burned or dumped could be pressed with natural starch into biodegradable seedling pots—helping community nurseries grow healthy plants without single-use plastic bags.',
      socialImpactMessage:
        'Farm waste can return to the earth by helping the next generation of plants grow.',
    },
  },
  {
    id: 'denim-school-tote',
    title: 'Heavy Denim & Canvas Offcuts',
    shortBeforeAfter: 'Denim scraps → School book tote',
    badge: 'Student Essential',
    category: 'fabric_textile',
    wasteImageUrl: '/demo/images/denim.jpg',
    fallbackConceptImageUrl: '/demo/images/Schooltote.jpg',
    fallbackVideoUrl: '/demo/videos/school-tote.mp4',
    defaultQuantity: 5,
    defaultUnit: 'kg',
    defaultLocation: 'Johor Bahru, Malaysia',
    preloadedAnalysis: {
      analysis: {
        identifiedMaterial: 'Heavyweight woven denim and indigo twill scraps',
        category: 'fabric_textile',
        confidenceLevel: 'high',
        uncertaintyNote:
          'Exact cotton-elastane stretch ratio and dye wash-fastness cannot be verified from a photo alone.',
        visibleCharacteristics: [
          'Diagonal twill weave typical of heavyweight denim',
          'High tear resistance and structured body',
          'Mixed indigo shades ideal for durable everyday carry items',
        ],
        conditionSummary:
          'Appears sturdy and intact; wash separately first to prevent indigo dye transfer.',
        inspectionRequiredNotice:
          'Pre-wash dark denim separately to check for dye bleeding, and remove any stray metal rivets or broken zippers before cutting.',
      },
      reuseIdeas: [
        {
          id: 'student-book-tote',
          title: 'Reinforced Denim Student Book Tote',
          proposedProduct: 'Heavy-duty school book bag with reinforced straps and front pocket',
          suitabilityReason:
            'Denim’s dense twill weave handles heavy textbooks and daily commutes far better than thin cotton.',
          preparationSteps: [
            'Wash scraps separately in cold water to remove excess surface dye.',
            'Cut sturdy rectangular front/back panels and double-fold strap strips.',
            'Box-stitch strap attachments with heavy-duty upholstery or denim thread.',
            'Add an outer pocket from leftover panel pieces for stationery or water bottles.',
          ],
          toolsOrSkills: [
            'Sewing machine with size 16/100 denim needle',
            'Heavy thread & sharp fabric shears',
            'Basic straight-stitch & box-stitch skill',
          ],
          safetyConsiderations: [
            'Pre-wash thoroughly so indigo dye does not stain school uniforms in rain.',
            'Inspect for sharp stray pins, rivets, or stiff zipper teeth before gifting.',
          ],
          practicalNextStep:
            'Cut 3 standard book-tote kits from the largest panels and test seam strength with 5 kg of books.',
          targetBeneficiaryHint: 'Community youth centers and back-to-school drives',
          storySeed:
            'Tough denim offcuts become a rugged book bag built to carry a student through the school year.',
          fallbackVideoUrl: '/demo/videos/school-tote.mp4',
        },
        {
          id: 'maker-work-apron',
          title: 'Heavy-Duty Workshop & Art Apron',
          proposedProduct: 'Pocketed utility apron for carpentry, pottery, or art students',
          suitabilityReason:
            'Thick twill protects clothing from dust, paint, and light workshop abrasion.',
          preparationSteps: [
            'Piece wide panels for chest and lap coverage.',
            'Stitch multi-slot tool pockets and adjustable cotton webbing ties.',
          ],
          toolsOrSkills: ['Denim needle sewing machine', 'Cotton webbing tape'],
          safetyConsiderations: [
            'Use breakaway or quick-untie waist straps around rotating workshop machinery.',
          ],
          practicalNextStep: 'Make a prototype apron for a local school art or carpentry club.',
          targetBeneficiaryHint: 'School art rooms and vocational trainees',
          storySeed: 'Discarded denim shields young makers while they learn hands-on crafts.',
          fallbackVideoUrl: '/demo/videos/work-apron.mp4',
        },
        {
          id: 'padded-laptop-sleeve',
          title: 'Patchwork Device & Tablet Sleeve',
          proposedProduct: 'Protective stitched sleeve lined with soft scrap cotton',
          suitabilityReason:
            'Denim outer shells resist scuffs while soft textile offcuts form an inner lining.',
          preparationSteps: [
            'Combine denim exterior with clean soft fleece or cotton batting scraps.',
            'Finish with a simple hook-and-loop or button-loop flap.',
          ],
          toolsOrSkills: ['Sewing machine', 'Measuring tape'],
          safetyConsiderations: [
            'Ensure any button or fastener is smooth and does not press directly against screens.',
          ],
          practicalNextStep: 'Standardize sleeve sizing for 13–14 inch school laptops.',
          targetBeneficiaryHint: 'Digital literacy nonprofits and student programs',
          storySeed: 'Two waste streams—denim and soft scraps—team up to protect learning devices.',
          fallbackVideoUrl: '/demo/videos/laptop-sleeve.mp4',
        },
      ],
      opportunities: [
        {
          groupType: 'Upcycling Fashion & Bag Makers',
          examples: ['Local denim repair ateliers', 'Social-enterprise bag studios'],
          potentialRole: 'Cut and box-stitch sturdy student totes from sorted denim offcuts.',
          disclaimer: 'Suggested opportunity only — not a confirmed buyer, recipient, or partnership.',
        },
        {
          groupType: 'Youth Education & Back-to-School Charities',
          examples: ['Community tuition centers', 'Student welfare NGOs'],
          potentialRole: 'Distribute durable, safety-checked book bags to students who need them.',
          disclaimer: 'Suggested opportunity only — not a confirmed buyer, recipient, or partnership.',
        },
      ],
      generatedAt: new Date().toISOString(),
      isDemoFallback: true,
      sourceLabel: 'Preloaded Pitch Demo',
    },
    fallbackStory: {
      storyHeadline: 'Tough denim scraps carrying tomorrow’s textbooks',
      storyNarrative:
        'Sturdy denim offcuts left over from garment production could be pre-washed, reinforced with box-stitched straps, and sewn into rugged school totes—helping students carry their books with pride.',
      socialImpactMessage:
        'Leftover denim doesn’t belong in the bin—it’s strong enough to carry a student’s education.',
    },
  },
];

export function getPresetById(id?: string | null): DemoPreset | undefined {
  if (!id) return undefined;
  return DEMO_PRESETS.find((preset) => preset.id === id);
}

/** Resolve the prepared demo video URL for a preset reuse idea (falls back to preset hero video). */
export function getPresetIdeaVideoUrl(
  presetId?: string | null,
  idea?: ReuseIdea | null
): string | undefined {
  if (!presetId) return idea?.fallbackVideoUrl;
  const preset = getPresetById(presetId);
  if (!preset) return idea?.fallbackVideoUrl;
  const matchedIdea = idea
    ? preset.preloadedAnalysis.reuseIdeas.find((item) => item.id === idea.id)
    : undefined;
  return idea?.fallbackVideoUrl || matchedIdea?.fallbackVideoUrl || preset.fallbackVideoUrl;
}
