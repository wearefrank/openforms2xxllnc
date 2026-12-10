import React from 'react';

function System({x, y, title, detail}: {x: number; y: number; title: string; detail: string}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="waf-flow__blocks"><rect width="190" height="62" rx="4" /></g>
      <text className="waf-flow__labels" x="10" y="25">{title}<tspan x="10" dy="22">{detail}</tspan></text>
    </g>
  );
}

export default function RegistrationSystem({notification = false}: {notification?: boolean}) {
  const id = notification ? 'notification-system' : 'direct-system';
  const y = notification ? 252 : 144;
  const arrows = {className: 'waf-flow__arrows', markerEnd: `url(#${id}-arrow)`};
  return (
    <svg className="waf-flow" viewBox={`0 0 640 ${y + 213}`} role="img" aria-labelledby={`${id}-title ${id}-desc`}>
      <title id={`${id}-title`}>{notification ? 'Notification registration with a dedicated Objects API' : 'Direct registration with Openforms2xxllnc'}</title>
      <desc id={`${id}-desc`}>Open Forms stores files in the Documenten API. {notification
        ? 'It writes the submission to the Objects API. The Notificaties API notifies Frank, which reads that object.'
        : 'It posts the submission directly to the integration. No separate source object exists.'} Frank reads documents, stores commands in its database, calls xxllnc via StUF, and optionally sends rejection email via SMTP.</desc>
      <defs><marker id={`${id}-arrow`} viewBox="0 0 10 10" markerWidth="7" markerHeight="7" refX="9" refY="5" orient="auto"><path className="waf-flow__arrowhead" d="M0 0 L10 5 L0 10 Z" /></marker></defs>
      <g {...arrows}>
        <path d="M198 37 H414" />
        {notification ? <>
          <path d="M102 68 V125" />
          <path d="M198 155 H414" />
          <path d="M511 188 V210 H324 V249" />
          <path d="M226 283 H100 V190" />
        </> : <path d="M102 68 V175 H221" />}
        <path d={`M418 ${y + 31} H625 V36 H612`} />
        <path d={`M272 ${y + 62} V${y + 85} H103 V${y + 145}`} />
        <path d={`M320 ${y + 62} V${y + 145}`} />
        <path d={`M368 ${y + 62} V${y + 85} H537 V${y + 145}`} />
      </g>
      <g className="waf-flow__edge-labels">
        <text x="231" y="28">Store files</text>
        {notification ? <>
          <text x="110" y="103">Register object</text>
          <text x="233" y="147">Publish event</text>
          <text x="336" y="231">Create callback</text>
          <text x="110" y="263">GET object</text>
        </> : <text x="110" y="117">POST submission</text>}
        <text x="436" y={y + 23}>Read files¹</text>
        <text x="115" y={y + 115}>Persist</text>
        <text x="328" y={y + 115}>StUF</text>
        <text x="449" y={y + 115}>Send mail</text>
      </g>
      <System x={6} y={5} title="Open Forms" detail="Form registration" />
      <System x={418} y={5} title="Documenten API" detail="Metadata and files" />
      {notification && <>
        <System x={6} y={126} title="Objects API" detail="Source object" />
        <System x={418} y={126} title="Notificaties API" detail="objecten channel" />
      </>}
      <System x={226} y={y} title="Openforms2xxllnc" detail="Frank!Framework" />
      <System x={8} y={y + 148} title="Database" detail="Queues and errors" />
      <System x={226} y={y + 148} title="xxllnc ZS/DMS" detail="Case and documents" />
      <System x={442} y={y + 148} title="SMTP relay" detail="Optional rejection mail" />
    </svg>
  );
}
