export function archiveProject(project,actor,now=Date.now()){
 if(!project)throw new Error('Project not found.');
 project.archivedAt=now;project.archivedBy=actor;
}
export function restoreProject(project){
 if(!project)throw new Error('Project not found.');
 delete project.archivedAt;delete project.archivedBy;
}
export function deleteProject(state,projectId,confirmation){
 const project=state.projects.find(p=>p.id===projectId);
 if(!project)throw new Error('Project not found.');
 if(String(confirmation).trim()!==project.name)throw new Error('Type the project name exactly to confirm deletion.');
 const removedIds=new Set(state.tasks.filter(t=>t.project===projectId).map(t=>t.id));
 const tasks=state.tasks.filter(t=>!removedIds.has(t.id)).map(t=>({...t,related:(t.related||[]).filter(id=>!removedIds.has(id)),...(removedIds.has(t.linkedTo)?{linkedTo:null}:{})}));
 return {projects:state.projects.filter(p=>p.id!==projectId),tasks};
}
