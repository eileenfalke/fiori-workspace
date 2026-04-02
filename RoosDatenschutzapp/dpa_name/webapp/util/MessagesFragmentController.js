sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/message/Message",
    "sap/ui/core/Messaging",
],
function (Controller, Message, Messaging) {
    "use strict";

    return Controller.extend("dpanspace.dpaname.controller.MessagesFragmentController", {

        onInit(){
            const me = this;
            const view = this.getView();
            me._messageManager = Messaging;
            view.setModel(me._messageManager.getMessageModel(),"messages");
        },
        
        /*
        *   [{type:"Error""Information""Sucess""Warning""None", message:"beliebiger String",}]
        */ 
        addMessages(aMessages){
            const me= this;
            me._messageManager.addMessage(aMessages);
        }

    });
});
