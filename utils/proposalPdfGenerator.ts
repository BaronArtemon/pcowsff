
import jsPDF from 'jspdf';
import { EstimateData, Room, GlobalSettings, Floor } from '../types';
import { PROPOSAL_LOGO_BASE64 } from '../assets/logoBase64';

const COLORS = {
  accent: '#FF6B00',
  black: '#000000',
  white: '#FFFFFF',
  muted: '#666666',
  light_gray: '#F3F4F6',
  card_bg: '#FAFAFA',
  card_border: '#E2E8F0'
};

// Feature badge colors matching the UI - Full readable labels
const FEATURE_COLORS = {
  lighting: { bg: '#FEF3C7', text: '#B45309', label: 'Lighting' },      // Amber
  hvac: { bg: '#DBEAFE', text: '#1D4ED8', label: 'Climate' },           // Blue
  curtains: { bg: '#E0E7FF', text: '#4338CA', label: 'Shading' },       // Indigo
  av: { bg: '#FCE7F3', text: '#BE185D', label: 'Audio' },               // Rose
  ui: { bg: '#F3E8FF', text: '#7C3AED', label: 'Controls' },            // Purple
  security: { bg: '#FEE2E2', text: '#DC2626', label: 'Security' },      // Red
  network: { bg: '#ECFDF5', text: '#059669', label: 'Network' },        // Green
  electrical: { bg: '#F1F5F9', text: '#475569', label: 'Power' }        // Slate
};

const PAGE_WIDTH = 3508;  // A4 Landscape 300 DPI
const PAGE_HEIGHT = 2480;
const MARGIN = 150;

// Helper to convert hex to RGB
const hexToRgb = (hex: string): [number, number, number] => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result 
    ? [parseInt(result[1], 16), parseInt(result[2], 16), parseInt(result[3], 16)]
    : [0, 0, 0];
};

export const generateProposalPDF = async (
  estimate: EstimateData | null,
  rooms: Room[],
  floors: Floor[] = [],
  settings: GlobalSettings,
  proposalCategories: any[]
) => {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'pt',
    format: [PAGE_WIDTH, PAGE_HEIGHT]
  });

  const drawLogo = (x: number, y: number, height: number = 150) => {
    if (PROPOSAL_LOGO_BASE64 && PROPOSAL_LOGO_BASE64.length > 100) {
      try {
        const props = doc.getImageProperties(PROPOSAL_LOGO_BASE64);
        const aspectRatio = props.width / props.height;
        const width = height * aspectRatio;
        doc.addImage(PROPOSAL_LOGO_BASE64, 'PNG', x, y, width, height, undefined, 'FAST');
      } catch (e) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(60);
        doc.setTextColor(0);
        doc.text('WONDER SMART HOME', x, y + 60);
      }
    }
  };

  const drawOrangeBox = (x: number, y: number, w: number, h: number) => {
    doc.setFillColor(COLORS.accent);
    doc.rect(x, y, w, h, 'F');
  };

  // Draw rounded rectangle
  const drawRoundedRect = (x: number, y: number, w: number, h: number, r: number, fill: string, stroke?: string) => {
    const [fr, fg, fb] = hexToRgb(fill);
    doc.setFillColor(fr, fg, fb);
    
    if (stroke) {
      const [sr, sg, sb] = hexToRgb(stroke);
      doc.setDrawColor(sr, sg, sb);
      doc.setLineWidth(4);
    }
    
    // Draw rounded rectangle using lines and arcs
    doc.roundedRect(x, y, w, h, r, r, stroke ? 'FD' : 'F');
  };

  // Draw a readable feature badge with icon symbol and optional quantity (for standalone use)
  const drawFeatureBadge = (x: number, y: number, type: keyof typeof FEATURE_COLORS, qty?: number) => {
    const colors = FEATURE_COLORS[type];
    const hasQty = qty !== undefined && qty > 0;
    const badgeW = hasQty ? 150 : 120;  // Wider for readability
    const badgeH = 50;  // Taller for readability
    const [bgR, bgG, bgB] = hexToRgb(colors.bg);
    const [txtR, txtG, txtB] = hexToRgb(colors.text);
    
    // Badge background
    doc.setFillColor(bgR, bgG, bgB);
    doc.roundedRect(x, y, badgeW, badgeH, 12, 12, 'F');
    
    // Icon circle
    doc.setFillColor(txtR, txtG, txtB);
    doc.circle(x + 24, y + badgeH / 2, 14, 'F');
    
    // Icon symbol (white on colored circle)
    doc.setFontSize(16);
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    const symbols: Record<string, string> = {
      lighting: 'L',
      hvac: 'C',
      curtains: 'S',
      av: 'A',
      ui: 'P',
      security: 'X',
      network: 'W',
      electrical: 'E'
    };
    doc.text(symbols[type] || '?', x + 24, y + badgeH / 2 + 6, { align: 'center' });
    
    // Label text with optional quantity - larger font
    doc.setFontSize(20);
    doc.setTextColor(txtR, txtG, txtB);
    doc.setFont('helvetica', 'bold');
    const label = hasQty ? `${colors.label} x${qty}` : colors.label;
    doc.text(label, x + 46, y + badgeH / 2 + 7);
    
    return badgeW + 12; // Return width for spacing
  };

  const scope = settings.projectScope;

  const isScopeEnabledForFeatureType = (type: string) => {
    switch (type) {
      case 'lighting':
        return scope.lightingControl;
      case 'hvac':
        return scope.climate;
      case 'curtains':
        return scope.shading;
      case 'ui':
        return scope.ui;
      case 'security':
        return scope.infrastructure;
      case 'av':
        return scope.audio;
      case 'network':
        return scope.network;
      case 'electrical':
        return scope.sockets;
      default:
        return true;
    }
  };

  const isScopeEnabledForCategoryTitle = (title: string) => {
    switch (title) {
      case 'Smart Lighting':
        return scope.lightingControl;
      case 'Climate Control (HVAC)':
        return scope.climate;
      case 'Automated Curtains & Blinds':
        return scope.shading;
      case 'Control Interfaces':
        return scope.ui;
      case 'Security & Access':
        return scope.infrastructure;
      case 'Audio / Video':
        return scope.audio;
      case 'Special Features':
        return scope.infrastructure;
      case 'Standard Electrical':
        return scope.sockets;
      default:
        return true;
    }
  };

  // Get feature summaries for room cards - returns badge type, quantity, and concise summary
  const getRoomFeatureSummaries = (room: Room): { type: keyof typeof FEATURE_COLORS; qty?: number; summary: string }[] => {
    const features: { type: keyof typeof FEATURE_COLORS; qty?: number; summary: string }[] = [];
    
    // Lighting
    if (room.functions.lighting.enabled && isScopeEnabledForFeatureType('lighting')) {
      const parts: string[] = [];
      const totalQty = (room.functions.lighting.daliBallasts || 0) + (room.functions.lighting.onOffRelays || 0);
      if (room.functions.lighting.daliLighting) parts.push('DALI');
      if (room.functions.lighting.dimming?.enabled) parts.push('Dimming');
      if (room.functions.lighting.scenes) parts.push('Scenes');
      if (room.functions.lighting.presenceLighting) parts.push('Presence');
      if (parts.length > 0 || totalQty > 0) {
        features.push({ type: 'lighting', qty: totalQty > 0 ? totalQty : undefined, summary: parts.join(', ') || 'Smart control' });
      }
    }
    
    // Climate
    if (room.functions.climate.enabled && isScopeEnabledForFeatureType('hvac')) {
      const parts: string[] = [];
      let qty = 0;
      if (room.functions.climate.fcuSystem?.enabled) { parts.push('FCU'); qty += room.functions.climate.fcuSystem.quantity; }
      if (room.functions.climate.underfloorSystem?.enabled) { parts.push('Underfloor'); qty += room.functions.climate.underfloorSystem.quantity; }
      if (room.functions.climate.vrfSystem?.enabled) { parts.push('VRF'); qty += room.functions.climate.vrfSystem.quantity; }
      if (room.functions.climate.exhaustFan?.enabled) parts.push('Exhaust');
      if (room.functions.climate.freshAir?.enabled) parts.push('Fresh air');
      if (parts.length > 0) {
        features.push({ type: 'hvac', qty: qty > 0 ? qty : undefined, summary: parts.slice(0, 3).join(', ') });
      }
    }
    
    // Curtains & Blinds
    if (room.functions.curtains.enabled && isScopeEnabledForFeatureType('curtains')) {
      const parts: string[] = [];
      let qty = 0;
      if (room.functions.curtains.curtainMotors?.enabled) { parts.push('Curtains'); qty += room.functions.curtains.curtainMotors.quantity; }
      if (room.functions.curtains.blindMotors?.enabled) { parts.push('Blinds'); qty += room.functions.curtains.blindMotors.quantity; }
      if (room.functions.curtains.groupControl) parts.push('Group');
      if (room.functions.curtains.conditionalAutomation) parts.push('Auto');
      if (parts.length > 0 || qty > 0) {
        features.push({ type: 'curtains', qty: qty > 0 ? qty : undefined, summary: parts.slice(0, 3).join(', ') || 'Motorized' });
      }
    }
    
    // Audio/Video
    if (room.functions.audioVideo.enabled && isScopeEnabledForFeatureType('av')) {
      const parts: string[] = [];
      const qty = (room.functions.audioVideo.speakers || 0) + (room.functions.audioVideo.wallSpeakers || 0);
      if (room.functions.audioVideo.speakers > 0) parts.push('Ceiling');
      if ((room.functions.audioVideo.wallSpeakers || 0) > 0) parts.push('Wall');
      if (room.functions.audioVideo.multiroom?.enabled) parts.push('Multi-room');
      if (room.functions.audioVideo.homeCinema?.enabled) parts.push('Cinema');
      if (parts.length > 0 || qty > 0) {
        features.push({ type: 'av', qty: qty > 0 ? qty : undefined, summary: parts.slice(0, 3).join(', ') || 'Audio' });
      }
    }
    
    // Interfaces/Controls
    if (room.functions.panels.enabled && isScopeEnabledForFeatureType('ui')) {
      const parts: string[] = [];
      let qty = 0;
      if (room.functions.panels.keypads?.enabled) { parts.push('Keypads'); qty += room.functions.panels.keypads.quantity; }
      if (room.functions.panels.wallTouchPanels?.enabled) { parts.push('Touch'); qty += room.functions.panels.wallTouchPanels.quantity; }
      if (room.functions.panels.inWallTablets?.enabled) { parts.push('Tablet'); qty += room.functions.panels.inWallTablets.quantity; }
      if (room.functions.panels.thermostats?.enabled) { parts.push('Stats'); qty += room.functions.panels.thermostats.quantity; }
      if (room.functions.panels.smartphoneControl) parts.push('App');
      if (room.functions.panels.homekitIntegration) parts.push('HomeKit');
      if (parts.length > 0) {
        features.push({ type: 'ui', qty: qty > 0 ? qty : undefined, summary: parts.slice(0, 3).join(', ') });
      }
    }
    
    // Security
    if (room.functions.security.enabled && isScopeEnabledForFeatureType('security')) {
      const parts: string[] = [];
      let qty = 0;
      if (room.functions.security.cameras?.enabled) { parts.push('CCTV'); qty += room.functions.security.cameras.quantity; }
      if (room.functions.security.motionSensors?.enabled) { parts.push('Motion'); qty += room.functions.security.motionSensors.quantity; }
      if (room.functions.security.doorWindowSensors?.enabled) { parts.push('Contacts'); qty += room.functions.security.doorWindowSensors.quantity; }
      if (room.functions.security.doorLock?.enabled) parts.push('Lock');
      if (room.functions.security.intercom?.enabled) parts.push('Intercom');
      if (room.functions.security.videoStorage?.enabled) parts.push('Storage');
      if (parts.length > 0) {
        features.push({ type: 'security', qty: qty > 0 ? qty : undefined, summary: parts.slice(0, 3).join(', ') });
      }
    }
    
    // Network
    if (room.functions.network.enabled && isScopeEnabledForFeatureType('network')) {
      const parts: string[] = [];
      let qty = 0;
      if (room.functions.network.accessPoints?.enabled) { parts.push('Wi-Fi'); qty += room.functions.network.accessPoints.quantity; }
      if (room.functions.network.dataPoints > 0) { parts.push('Ethernet'); qty += room.functions.network.dataPoints; }
      if (parts.length > 0) {
        features.push({ type: 'network', qty: qty > 0 ? qty : undefined, summary: parts.join(', ') });
      }
    }
    
    // Electrical
    if (room.functions.electrical.enabled && isScopeEnabledForFeatureType('electrical')) {
      const parts: string[] = [];
      let qty = 0;
      if (room.functions.electrical.sockets > 0) { parts.push('Sockets'); qty += room.functions.electrical.sockets; }
      if ((room.functions.electrical.switches || 0) > 0) { parts.push('Switches'); qty += room.functions.electrical.switches || 0; }
      if (room.functions.electrical.unifiedDesign) parts.push('Unified');
      if (parts.length > 0) {
        features.push({ type: 'electrical', qty: qty > 0 ? qty : undefined, summary: parts.slice(0, 3).join(', ') });
      }
    }
    
    return features;
  };

  // Draw a room card with badges and summary lines
  const drawRoomCard = (
    x: number, 
    y: number, 
    w: number, 
    h: number, 
    room: Room
  ) => {
    // Card background with subtle shadow effect (darker border at bottom-right)
    doc.setFillColor(...hexToRgb('#E2E8F0'));
    doc.roundedRect(x + 6, y + 6, w, h, 20, 20, 'F'); // Shadow
    drawRoundedRect(x, y, w, h, 20, COLORS.white, COLORS.card_border);
    
    // Clean header section - subtle gray background, no orange accent
    const headerH = 120;
    doc.setFillColor(...hexToRgb('#F8FAFC'));
    doc.roundedRect(x + 4, y + 4, w - 8, headerH, 18, 18, 'F');
    
    // Room name - much larger font (2.5x)
    doc.setFontSize(56);
    doc.setTextColor(...hexToRgb(COLORS.black));
    doc.setFont('helvetica', 'bold');
    const maxNameLen = Math.floor(w / 40);
    const roomName = room.name.length > maxNameLen ? room.name.substring(0, maxNameLen - 2) + '..' : room.name;
    doc.text(roomName.toUpperCase(), x + 24, y + 65);
    
    // Room type and area - much larger (2x)
    doc.setFontSize(36);
    doc.setTextColor(...hexToRgb(COLORS.muted));
    doc.setFont('helvetica', 'normal');
    doc.text(`${room.type} · ${room.area} m²`, x + 24, y + 105);
    
    // Get feature summaries
    const features = getRoomFeatureSummaries(room);
    
    // Feature badges + summaries section - 2 columns within card
    const badgeColWidth = (w - 48) / 2;
    const badgeStartY = y + headerH + 30;
    const featureRowHeight = 110; // Height per feature (badge + summary)
    const badgeH = 55;
    
    features.forEach((feature, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const featureX = x + 24 + (col * badgeColWidth);
      const featureY = badgeStartY + (row * featureRowHeight);
      
      // Stop if we'd exceed card bounds
      if (featureY + featureRowHeight > y + h - 20) return;
      
      const colors = FEATURE_COLORS[feature.type];
      const [bgR, bgG, bgB] = hexToRgb(colors.bg);
      const [txtR, txtG, txtB] = hexToRgb(colors.text);
      
      // Badge background - much larger
      const badgeW = feature.qty ? 220 : 180;
      doc.setFillColor(bgR, bgG, bgB);
      doc.roundedRect(featureX, featureY, badgeW, badgeH, 12, 12, 'F');
      
      // Badge label - much larger font (2x)
      doc.setFontSize(32);
      doc.setTextColor(txtR, txtG, txtB);
      doc.setFont('helvetica', 'bold');
      const badgeLabel = feature.qty ? `${colors.label} x${feature.qty}` : colors.label;
      doc.text(badgeLabel, featureX + 16, featureY + 37);
      
      // Summary line below badge - much larger (2x)
      doc.setFontSize(28);
      doc.setTextColor(...hexToRgb(COLORS.muted));
      doc.setFont('helvetica', 'normal');
      const maxSummaryLen = Math.floor(badgeColWidth / 18);
      const summary = feature.summary.length > maxSummaryLen 
        ? feature.summary.substring(0, maxSummaryLen - 2) + '..' 
        : feature.summary;
      doc.text(summary, featureX + 8, featureY + badgeH + 30);
    });
    
    // If no features, show placeholder
    if (features.length === 0) {
      doc.setFontSize(36);
      doc.setTextColor(...hexToRgb(COLORS.muted));
      doc.setFont('helvetica', 'italic');
      doc.text('Standard room', x + 24, badgeStartY + 30);
    }
  };

  // --- PAGE 1: COVER ---
  doc.setFillColor(COLORS.white);
  doc.rect(0, 0, PAGE_WIDTH, PAGE_HEIGHT, 'F');
  drawLogo(MARGIN, MARGIN, 180);
  
  // Design crosshair element
  doc.setDrawColor(0);
  doc.setLineWidth(3);
  const centerX = PAGE_WIDTH * 0.5;
  const topY = MARGIN + 90;
  doc.line(centerX - 50, topY, centerX + 50, topY);
  doc.line(centerX, topY - 50, centerX, topY + 50);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(85);
  doc.setTextColor(COLORS.black);
  doc.text('Development of integration', MARGIN, PAGE_HEIGHT * 0.6);
  doc.text('and automation systems', MARGIN, PAGE_HEIGHT * 0.6 + 110);

  const detailX = PAGE_WIDTH * 0.6;
  const detailY = PAGE_HEIGHT * 0.35;
  doc.setFontSize(30);
  doc.setTextColor(COLORS.muted);
  doc.text('Client:', detailX, detailY);
  doc.setFontSize(70);
  doc.setTextColor(COLORS.black);
  doc.text(settings.clientName || 'Valued Partner', detailX, detailY + 90);
  
  doc.setFontSize(30);
  doc.setTextColor(COLORS.muted);
  doc.text('Project location:', detailX, detailY + 240);
  doc.setFontSize(55);
  doc.setTextColor(COLORS.black);
  doc.text(settings.projectLocation || 'Global Residence', detailX, detailY + 320, { maxWidth: 1000 });

  doc.setFontSize(30);
  doc.setTextColor(COLORS.muted);
  doc.text('Office:', MARGIN, PAGE_HEIGHT - 350);
  doc.setFontSize(40);
  doc.setTextColor(COLORS.black);
  doc.text(settings.officeAddress || 'Wonder Smart Home HQ', MARGIN, PAGE_HEIGHT - 280, { maxWidth: 1500 });
  
  drawOrangeBox(PAGE_WIDTH - 1200, PAGE_HEIGHT - 800, 1200, 800);

  // --- PAGE 2+: PROJECT COMPOSITION (ONE FLOOR PER PAGE) ---
  const orderedFloors = (floors && floors.length > 0)
    ? [...floors].sort((a, b) => a.order - b.order)
    : Array.from(new Set(rooms.map(room => room.floor))).map((floorId, index) => ({
        id: floorId || `floor-${index + 1}`,
        name: floorId || `Floor ${index + 1}`,
        order: index
      }));

  const floorGroups = orderedFloors
    .map(floor => ({ floor, rooms: rooms.filter(room => room.floor === floor.id) }))
    .filter(group => group.rooms.length > 0);

  const compositionGroups = floorGroups.length > 0
    ? floorGroups
    : [{ floor: { id: 'project', name: 'Project', order: 0 }, rooms }];

  // Room cards grid - 3 columns with large readable text
  const colCount = 3;
  const gridPadding = 35;
  const cardWidth = (PAGE_WIDTH - (MARGIN * 2) - (gridPadding * (colCount - 1))) / colCount;
  const cardHeight = 580;  // Much taller cards for 2-3x larger text

  compositionGroups.forEach(({ floor, rooms: floorRooms }) => {
    doc.addPage();
    doc.setFillColor(COLORS.white);
    doc.rect(0, 0, PAGE_WIDTH, PAGE_HEIGHT, 'F');
    drawLogo(MARGIN, MARGIN / 2, 120);
    
    doc.setFontSize(90);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(COLORS.black);
    doc.text(`PROJECT COMPOSITION: ${floor.name.toUpperCase()}`, MARGIN, 520, { maxWidth: PAGE_WIDTH - (MARGIN * 2) });

    doc.setFontSize(36);
    doc.setTextColor(COLORS.muted);
    doc.setFont('helvetica', 'normal');
    doc.text('Smart systems configured for each area of your property:', MARGIN, 590);

    let cardX = MARGIN;
    let cardY = 650;

    floorRooms.forEach((room, idx) => {
      if (idx > 0 && idx % colCount === 0) {
        cardX = MARGIN;
        cardY += cardHeight + gridPadding;
      }

      if (cardY + cardHeight > PAGE_HEIGHT - 60) {
        doc.addPage();
        doc.setFillColor(COLORS.white);
        doc.rect(0, 0, PAGE_WIDTH, PAGE_HEIGHT, 'F');
        drawLogo(MARGIN, MARGIN / 2, 100);
        
        // Continue header on new page for the same floor
        doc.setFontSize(45);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(COLORS.muted);
        doc.text(`PROJECT COMPOSITION (CONTINUED): ${floor.name.toUpperCase()}`, MARGIN, 340, { maxWidth: PAGE_WIDTH - (MARGIN * 2) });
        
        cardY = 400;
        cardX = MARGIN;
      }

      drawRoomCard(cardX, cardY, cardWidth, cardHeight, room);
      
      cardX += cardWidth + gridPadding;
    });
  });

  // --- PAGE 3+: FUNCTIONAL PROPOSAL (SINGLE COLUMN CATEGORIES, 2-COLUMN FEATURES) ---
  doc.addPage();
  doc.setFillColor(COLORS.white);
  doc.rect(0, 0, PAGE_WIDTH, PAGE_HEIGHT, 'F');
  drawLogo(MARGIN, MARGIN / 2, 120);
  
  doc.setFontSize(100);
  doc.setFont('helvetica', 'bold');
  doc.text('FUNCTIONAL PROPOSAL:', MARGIN, 480);

  // Larger font sizes for better readability
  const catTitleSize = 60;
  const titleSize = 48;
  const descSize = 34;
  const areaSize = 30;
  const sectionGap = 80;

  // Line heights
  const titleLineHeight = titleSize * 1.25;
  const descLineHeight = descSize * 1.35;
  const areaLineHeight = areaSize * 1.35;
  const catTitleLineHeight = catTitleSize * 1.35;

  let curY = 600;
  // Full width for category, features in 2 columns inside
  const fullWidth = PAGE_WIDTH - (MARGIN * 2);
  const featureColWidth = (fullWidth / 2) - 60;
  const featureColGap = 80;

  // Helper to calculate feature block height
  const getFeatureBlockHeight = (f: any): number => {
    doc.setFontSize(descSize);
    const descLines = doc.splitTextToSize(f.description, featureColWidth - 50);
    const applicableRooms = rooms.filter(r => f.check(r)).map(r => r.name).join(', ');
    doc.setFontSize(areaSize);
    const areaText = 'AREAS: ' + applicableRooms.toUpperCase();
    const areaLines = doc.splitTextToSize(areaText, featureColWidth - 50);
    
    return titleLineHeight + 15 + (descLines.length * descLineHeight) + 10 + (areaLines.length * areaLineHeight) + 35;
  };

  // Helper to calculate total category height (header + all features in 2-column layout)
  const getCategoryTotalHeight = (cat: any, activeFeats: any[]): number => {
    const catHeaderHeight = catTitleLineHeight + 60;
    
    // Calculate feature heights in pairs (2-column layout)
    let totalFeaturesHeight = 0;
    for (let i = 0; i < activeFeats.length; i += 2) {
      const leftHeight = getFeatureBlockHeight(activeFeats[i]);
      const rightHeight = activeFeats[i + 1] ? getFeatureBlockHeight(activeFeats[i + 1]) : 0;
      totalFeaturesHeight += Math.max(leftHeight, rightHeight);
    }
    
    return catHeaderHeight + totalFeaturesHeight + sectionGap;
  };

  const scopedProposalCategories = proposalCategories.filter((cat: any) => isScopeEnabledForCategoryTitle(cat.title));

  scopedProposalCategories.forEach((cat) => {
    const activeFeats = cat.features.filter((f: any) => rooms.some(r => f.check(r)));
    if (activeFeats.length === 0) return;

    // Calculate total height for this category
    const categoryHeight = getCategoryTotalHeight(cat, activeFeats);
    
    // Check if entire category fits on current page - if not, start new page
    // Categories MUST NOT be split across pages
    if (curY + categoryHeight > PAGE_HEIGHT - 150) {
      doc.addPage();
      doc.setFillColor(COLORS.white);
      doc.rect(0, 0, PAGE_WIDTH, PAGE_HEIGHT, 'F');
      drawLogo(MARGIN, MARGIN / 2, 120);
      curY = 280;
    }

    // Category Header (full width)
    doc.setFillColor(COLORS.accent);
    doc.rect(MARGIN, curY - 30, 100, 12, 'F');
    doc.setFontSize(catTitleSize);
    doc.setTextColor(COLORS.muted);
    doc.setFont('helvetica', 'bold');
    doc.text(cat.title.toUpperCase(), MARGIN, curY + 30);

    curY += catTitleLineHeight + 50;

    // Render features in 2-column grid
    for (let i = 0; i < activeFeats.length; i += 2) {
      const leftFeat = activeFeats[i];
      const rightFeat = activeFeats[i + 1];
      
      const leftHeight = getFeatureBlockHeight(leftFeat);
      const rightHeight = rightFeat ? getFeatureBlockHeight(rightFeat) : 0;
      const rowHeight = Math.max(leftHeight, rightHeight);
      
      // Render left feature
      const leftX = MARGIN;
      let featY = curY;
      
      doc.setFontSize(titleSize);
      doc.setTextColor(COLORS.black);
      doc.setFont('helvetica', 'bold');
      doc.text('• ' + leftFeat.title, leftX + 20, featY);
      featY += titleLineHeight + 8;
      
      doc.setFontSize(descSize);
      doc.setTextColor(COLORS.muted);
      doc.setFont('helvetica', 'normal');
      const leftDescLines = doc.splitTextToSize(leftFeat.description, featureColWidth - 50);
      doc.text(leftDescLines, leftX + 50, featY);
      featY += (leftDescLines.length * descLineHeight) + 8;
      
      const leftApplicableRooms = rooms.filter(r => leftFeat.check(r)).map(r => r.name).join(', ');
      doc.setFontSize(areaSize);
      doc.setTextColor(COLORS.accent);
      doc.setFont('helvetica', 'bold');
      const leftAreaText = 'AREAS: ' + leftApplicableRooms.toUpperCase();
      const leftAreaLines = doc.splitTextToSize(leftAreaText, featureColWidth - 50);
      doc.text(leftAreaLines, leftX + 50, featY);
      
      // Render right feature if exists
      if (rightFeat) {
        const rightX = MARGIN + featureColWidth + featureColGap;
        featY = curY;
        
        doc.setFontSize(titleSize);
        doc.setTextColor(COLORS.black);
        doc.setFont('helvetica', 'bold');
        doc.text('• ' + rightFeat.title, rightX + 20, featY);
        featY += titleLineHeight + 8;
        
        doc.setFontSize(descSize);
        doc.setTextColor(COLORS.muted);
        doc.setFont('helvetica', 'normal');
        const rightDescLines = doc.splitTextToSize(rightFeat.description, featureColWidth - 50);
        doc.text(rightDescLines, rightX + 50, featY);
        featY += (rightDescLines.length * descLineHeight) + 8;
        
        const rightApplicableRooms = rooms.filter(r => rightFeat.check(r)).map(r => r.name).join(', ');
        doc.setFontSize(areaSize);
        doc.setTextColor(COLORS.accent);
        doc.setFont('helvetica', 'bold');
        const rightAreaText = 'AREAS: ' + rightApplicableRooms.toUpperCase();
        const rightAreaLines = doc.splitTextToSize(rightAreaText, featureColWidth - 50);
        doc.text(rightAreaLines, rightX + 50, featY);
      }
      
      curY += rowHeight;
    }

    curY += sectionGap;
  });

  // --- EXCLUDED FROM PROJECT (COMPACT, SAME PAGE IF POSSIBLE) ---
  // Collect all excluded features
  const excludedByCategory: { title: string; features: string[] }[] = [];
  scopedProposalCategories.forEach(cat => {
    const inactiveFeats = cat.features.filter((f: any) => !rooms.some(r => f.check(r)));
    if (inactiveFeats.length > 0) {
      excludedByCategory.push({
        title: cat.title,
        features: inactiveFeats.map((f: any) => f.title)
      });
    }
  });

  // Only render excluded section if there are excluded features
  if (excludedByCategory.length > 0) {
    // LARGER font sizes for excluded section as requested
    let exclHeaderSize = 70;
    let exclSubheadSize = 34;
    let exclCatTitleSize = 38;
    let exclFeatureSize = 32;
    let exclCatTitleLineHeight = exclCatTitleSize * 1.4;
    let exclFeatureLineHeight = exclFeatureSize * 1.4;
    
    // Start excluded section on a new page to avoid splitting
    doc.addPage();
    doc.setFillColor(COLORS.white);
    doc.rect(0, 0, PAGE_WIDTH, PAGE_HEIGHT, 'F');
    drawLogo(MARGIN, MARGIN / 2, 120);
    curY = 360;
    
    // Column width for excluded items
    const exclColWidth = (PAGE_WIDTH - (MARGIN * 2)) / 3 - 50;

    const calculateExcludedHeight = () => {
      const headerHeight = 150;
      let totalHeight = headerHeight;
      excludedByCategory.forEach(cat => {
        totalHeight += exclCatTitleLineHeight + 20;
        cat.features.forEach(feature => {
          doc.setFontSize(exclFeatureSize);
          const featLines = doc.splitTextToSize('– ' + feature, exclColWidth);
          totalHeight += featLines.length * exclFeatureLineHeight;
        });
        totalHeight += 25;
      });
      return totalHeight;
    };

    // If excluded section is too tall, reduce sizes to keep it on one page
    let totalExcludedHeight = calculateExcludedHeight();
    while (totalExcludedHeight > PAGE_HEIGHT - 200 && exclFeatureSize > 18) {
      exclHeaderSize -= 4;
      exclSubheadSize -= 2;
      exclCatTitleSize -= 2;
      exclFeatureSize -= 2;
      exclCatTitleLineHeight = exclCatTitleSize * 1.4;
      exclFeatureLineHeight = exclFeatureSize * 1.4;
      totalExcludedHeight = calculateExcludedHeight();
    }

    // Header for excluded section - LARGER TEXT
    doc.setFontSize(exclHeaderSize);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(COLORS.muted);
    doc.text('EXCLUDED FROM PROJECT:', MARGIN, curY);
    
    doc.setFontSize(exclSubheadSize);
    doc.setFont('helvetica', 'normal');
    doc.text('Features not included in current scope', MARGIN, curY + 60);
    
    curY += 150; // Larger header height for bigger text
    
    // Render excluded items in compact multi-column format
    let exclCol = 0;
    let exclY = curY;
    const startExclY = curY;

    let stopRendering = false;
    excludedByCategory.forEach(cat => {
      if (stopRendering) return;
      // Calculate height needed for this category
      let catHeight = exclCatTitleLineHeight + 15;
      cat.features.forEach(feature => {
        doc.setFontSize(exclFeatureSize);
        const featLines = doc.splitTextToSize('– ' + feature, exclColWidth);
        catHeight += featLines.length * exclFeatureLineHeight;
      });
      catHeight += 20;
      
      // Check if we need to move to next column or page
      if (exclY + Math.min(catHeight, exclCatTitleLineHeight + 80) > PAGE_HEIGHT - 150) {
        exclCol++;
        exclY = startExclY;
        if (exclCol >= 3) {
          stopRendering = true;
          return;
        }
      }

      const exclX = MARGIN + (exclCol * (exclColWidth + 50));

      doc.setFontSize(exclCatTitleSize);
      doc.setTextColor(COLORS.muted);
      doc.setFont('helvetica', 'bold');
      doc.text(cat.title.toUpperCase(), exclX, exclY);
      
      exclY += exclCatTitleLineHeight + 10;
      
      cat.features.forEach(feature => {
        // Check if this feature needs column wrap
        doc.setFontSize(exclFeatureSize);
        const featText = '– ' + feature;
        const featLines = doc.splitTextToSize(featText, exclColWidth);
        const featHeight = featLines.length * exclFeatureLineHeight;
        
        if (exclY + featHeight > PAGE_HEIGHT - 150) {
          exclCol++;
          exclY = startExclY;
          if (exclCol >= 3) {
            stopRendering = true;
            return;
          }
        }
        
        const currentExclX = MARGIN + (exclCol * (exclColWidth + 50));
        doc.setTextColor('#94A3B8');
        doc.setFont('helvetica', 'normal');
        doc.text(featLines, currentExclX + 15, exclY);
        exclY += featHeight;
      });
      
      exclY += 20;
    });
  }

  // --- LAST PAGE: THANK YOU ---
  doc.addPage();
  doc.setFillColor(COLORS.white);
  doc.rect(0, 0, PAGE_WIDTH, PAGE_HEIGHT, 'F');
  drawLogo(MARGIN, MARGIN, 180);
  
  doc.setFontSize(180);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(COLORS.black);
  doc.text('THANK YOU FOR', MARGIN, PAGE_HEIGHT * 0.5);
  doc.text('REACHING OUT!', MARGIN, PAGE_HEIGHT * 0.5 + 200);

  doc.setFontSize(60);
  doc.text('ALEXANDER BOGUCHARSKIY', MARGIN, PAGE_HEIGHT - 550);
  doc.setFontSize(40);
  doc.setTextColor(COLORS.muted);
  doc.text('CEO | WONDERSMART.IO', MARGIN, PAGE_HEIGHT - 470);
  
  drawOrangeBox(PAGE_WIDTH * 0.7, PAGE_HEIGHT * 0.6, PAGE_WIDTH * 0.3, PAGE_HEIGHT * 0.4);

  doc.save(`Wonder_Proposal_${settings.clientName?.replace(/\s+/g, '_') || 'Project'}.pdf`);
};
